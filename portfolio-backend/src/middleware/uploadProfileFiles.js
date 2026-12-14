const multer = require ('multer');
const path = require ('path');
const fs = require ('fs');
const crypto = require ('crypto');

const IMAGE_DIR = path.join (__dirname, '..', 'uploads', 'profile-images');
const RESUME_DIR = path.join (__dirname, '..', 'uploads', 'resumes');
fs.mkdirSync (IMAGE_DIR, {recursive: true});
fs.mkdirSync (RESUME_DIR, {recursive: true});

// One rule per file field sent by the Angular form
const RULES = {
  profileImage: {
    dir: IMAGE_DIR,
    maxSize: 2 * 1024 * 1024,
    types: {'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp'},
    typeError: 'Profile image must be a JPEG, PNG or WebP file',
    sizeError: 'Profile image must be 2 MB or smaller',
  },
  resume: {
    dir: RESUME_DIR,
    maxSize: 5 * 1024 * 1024,
    types: {'application/pdf': '.pdf'},
    typeError: 'Resume must be a PDF file',
    sizeError: 'Resume must be 5 MB or smaller',
  },
};

const storage = multer.diskStorage ({
  destination: (req, file, cb) => cb (null, RULES[file.fieldname].dir),
  // random name + extension from the MIME type (never trust the original name)
  filename: (req, file, cb) =>
    cb (null, `${crypto.randomUUID ()}${RULES[file.fieldname].types[file.mimetype]}`),
});

const upload = multer ({
  storage,
  limits: {fileSize: 5 * 1024 * 1024}, // hard ceiling; per-field limits are checked below
  fileFilter: (req, file, cb) => {
    const rule = RULES[file.fieldname];
    if (!rule) return cb (new Error (`Unexpected file field "${file.fieldname}"`));
    if (!rule.types[file.mimetype]) return cb (new Error (rule.typeError));
    cb (null, true);
  },
}).fields ([
  {name: 'profileImage', maxCount: 1},
  {name: 'resume', maxCount: 1},
]);

// The MIME type comes from the client and can be faked, so check the real file header too
function hasValidSignature (filePath, mime) {
  const buf = Buffer.alloc (12);
  const fd = fs.openSync (filePath, 'r');
  try {
    fs.readSync (fd, buf, 0, 12, 0);
  } finally {
    fs.closeSync (fd);
  }

  if (mime === 'image/jpeg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mime === 'image/png') {
    return buf.subarray (0, 4).equals (Buffer.from ([0x89, 0x50, 0x4e, 0x47]));
  }
  if (mime === 'image/webp') {
    return (
      buf.subarray (0, 4).toString ('ascii') === 'RIFF' &&
      buf.subarray (8, 12).toString ('ascii') === 'WEBP'
    );
  }
  if (mime === 'application/pdf') {
    return buf.subarray (0, 4).toString ('ascii') === '%PDF';
  }
  return false;
}

// Accepts multipart/form-data (text fields + optional profileImage / resume files).
// A normal JSON request passes straight through, so old clients keep working.
const handler = (req, res, next) => {
  upload (req, res, err => {
    if (err) {
      // multer already deletes files it saved when it fails
      const message = err.code === 'LIMIT_FILE_SIZE'
        ? 'File is too large (image max 2 MB, resume max 5 MB)'
        : err.message;
      return res.status (400).json ({success: false, message});
    }

    const files = Object.values (req.files || {}).flat ();
    const reject = message => {
      files.forEach (f => fs.unlink (f.path, () => {})); // don't keep half of a rejected upload
      return res.status (400).json ({success: false, message});
    };

    for (const file of files) {
      const rule = RULES[file.fieldname];
      if (file.size > rule.maxSize) return reject (rule.sizeError);
      if (!hasValidSignature (file.path, file.mimetype)) {
        return reject (`${file.fieldname === 'resume' ? 'Resume' : 'Profile image'} is not a valid file`);
      }
    }

    next ();
  });
};

module.exports = handler;
module.exports.IMAGE_DIR = IMAGE_DIR;
module.exports.RESUME_DIR = RESUME_DIR;
