const profileRepository = require ('../repositories/profileRepository');

function httpError (message, statusCode) {
  const error = new Error (message);
  error.statusCode = statusCode;
  return error;
}

// The owner always comes from the token, never from the request body.
function cleanData (data = {}) {
  // profileImage is only ever changed through the /image endpoints
  const {
    userId,
    _id,
    createdAt,
    updatedAt,
    __v,
    profileImage,
    resume,
    removeProfileImage,
    removeResume,
    ...rest
  } = data;
  return rest;
}

const fs = require ('fs');
const path = require ('path');
const {UPLOAD_DIR} = require ('../middleware/uploadProfileImage');
const {IMAGE_DIR, RESUME_DIR} = require ('../middleware/uploadProfileFiles');
const IMAGE_URL_PREFIX = '/uploads/profile-images';

// delete a stored image file (basename() blocks path traversal)
function removeFile (fileName) {
  if (!fileName) return;
  fs.unlink (path.join (UPLOAD_DIR, path.basename (fileName)), () => {});
}
// Never let the client set these through req.body
function sanitize (data) {
  const {profileImage, userId, _id, ...safe} = data || {};
  return safe;
}
// Send the frontend a ready-to-use imageUrl instead of internal file info
function format (profile) {
  if (!profile) return null;
  const obj = profile.toObject ? profile.toObject () : profile;
  const {profileImage} = obj;
  return {
    ...obj, // keep profileImage so the Angular side gets the same shape as GET /profile
    imageUrl: profileImage && profileImage.fileName
      ? `${IMAGE_URL_PREFIX}/${profileImage.fileName}`
      : null,
  };
}
class ProfileService {
  async getProfile (userId) {
    const profile = await profileRepository.getProfile (userId);
    if (!profile) throw httpError ('Profile not found', 404);
    return profile;
  }

  async createProfile (userId, data) {
    const existingProfile = await profileRepository.getProfile (userId);
    if (existingProfile) throw httpError ('Profile already exists', 409);

    return await profileRepository.createProfile (userId, cleanData (data));
  }

  async updateProfile (userId, data) {
    return await profileRepository.updateProfile (userId, cleanData (data));
  }

  // Whole profile form in one request (multipart/form-data or plain JSON).
  // Text fields come from `body`; optional files come from `files` (multer).
  async saveProfile (userId, body = {}, files = {}) {
    const newImage = files.profileImage && files.profileImage[0];
    const newResume = files.resume && files.resume[0];

    try {
      const existing = await profileRepository.getProfile (userId);
      const set = cleanData (body);
      const unset = {};

      // multipart can't carry nested objects, so Angular sends socialLinks as a JSON string
      if (typeof set.socialLinks === 'string') {
        try {
          set.socialLinks = JSON.parse (set.socialLinks);
        } catch (e) {
          throw httpError ('socialLinks must be valid JSON', 400);
        }
      }

      if (newImage) {
        set.profileImage = {
          fileName: newImage.filename,
          mimeType: newImage.mimetype,
          size: newImage.size,
        };
      } else if (body.removeProfileImage === 'true') {
        unset.profileImage = '';
      }

      if (newResume) {
        set.resume = {
          fileName: newResume.filename,
          originalName: path.basename (newResume.originalname).slice (0, 120),
          mimeType: newResume.mimetype,
          size: newResume.size,
        };
      } else if (body.removeResume === 'true') {
        unset.resume = '';
      }

      const updated = await profileRepository.saveProfile (userId, set, unset);

      // DB saved -> now delete the files that were replaced or removed
      const imageChanged = newImage || 'profileImage' in unset;
      if (imageChanged && existing && existing.profileImage) {
        removeFile (existing.profileImage.fileName, IMAGE_DIR);
      }
      const resumeChanged = newResume || 'resume' in unset;
      if (resumeChanged && existing && existing.resume) {
        removeFile (existing.resume.fileName, RESUME_DIR);
      }

      return updated;
    } catch (error) {
      // save failed -> don't leave the new uploads behind as orphans
      if (newImage) removeFile (newImage.filename, IMAGE_DIR);
      if (newResume) removeFile (newResume.filename, RESUME_DIR);
      throw error;
    }
  }
  
  async getPublicProfile (username) {
    const profile = await profileRepository.getPublicProfile (username);
    if (!profile) throw httpError ('Portfolio not found', 404);
    return profile;
  }

  async setProfileImage (userId, file) {
    try {
      const existing = await profileRepository.getProfile (userId);
      if (!existing) {
        throw httpError ('Create your profile before uploading an image', 404);
      }

      const updated = await profileRepository.setProfileImage (userId, {
        fileName: file.filename,
        mimeType: file.mimetype,
        size: file.size,
      });

      // new image saved, now remove the old file
      if (existing.profileImage && existing.profileImage.fileName) {
        removeFile (existing.profileImage.fileName);
      }

      return format (updated);
    } catch (error) {
      removeFile (file.filename); // don't leave an orphan file behind
      throw error;
    }
  }

  async deleteProfileImage (userId) {
    const existing = await profileRepository.getProfile (userId);
    if (!existing) throw httpError ('Profile not found', 404);

    const updated = await profileRepository.removeProfileImage (userId);
    if (existing.profileImage && existing.profileImage.fileName) {
      removeFile (existing.profileImage.fileName);
    }
    return format (updated);
  }
}

module.exports = new ProfileService ();
