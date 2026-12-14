const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads', 'profile-images');
fs.mkdirSync(UPLOAD_DIR, {recursive: true});

const EXT_BY_MIME = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    // random name + extension from the MIME type (never trust the original name)
    cb(null, `${crypto.randomUUID()}${EXT_BY_MIME[file.mimetype]}`);
  },
});

const upload = multer({
  storage,
  limits: {fileSize: 2 * 1024 * 1024}, // 2 MB
  fileFilter: (req, file, cb) =>
    EXT_BY_MIME[file.mimetype]
      ? cb(null, true)
      : cb(new Error('Only JPEG, PNG or WebP images are allowed')),
}).single('profileImage'); // form field name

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
  return false;
}

const handler = (req, res, next) => {
  upload (req, res, err => {
    if (err) {
      const message = err.code === 'LIMIT_FILE_SIZE'
        ? 'Image must be 2 MB or smaller'
        : err.message;
      return res.status (400).json ({success: false, message});
    }

    if (!req.file) {
      return res.status (400).json ({
        success: false,
        message: 'No image uploaded. Send it in the "profileImage" form field.',
      });
    }

    if (!hasValidSignature (req.file.path, req.file.mimetype)) {
      fs.unlink (req.file.path, () => {});
      return res
        .status (400)
        .json ({success: false, message: 'File is not a valid image'});
    }

    next ();
  });
};

module.exports = handler;
module.exports.UPLOAD_DIR = UPLOAD_DIR;