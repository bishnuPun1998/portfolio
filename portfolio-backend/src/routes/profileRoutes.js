const express = require ('express');
const router = express.Router ();

const authenticateToken = require ('../middleware/auth');
const profileController = require ('../controllers/profileController');
const uploadProfileImage = require ('../middleware/uploadProfileImage');


// PUBLIC - used by a user's public portfolio page (/u/:username)
router.get ('/public/:username', profileController.getPublicProfile);

// Everything below is the logged-in user's own profile (req.user.userId)
router.use (authenticateToken);

router.get ('/', profileController.getProfile);

router.post ('/', profileController.createProfile);

router.put ('/', profileController.updateProfile);

// Profile image (multipart/form-data, field name: profileImage)
router.put ('/image', uploadProfileImage, profileController.uploadImage);

router.delete ('/image', profileController.deleteImage);

module.exports = router;

