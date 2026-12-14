const profileService = require ('../services/profileService');

class ProfileController {
  async getProfile (req, res, next) {
    try {
      const profile = await profileService.getProfile (req.user.userId);

      res.status (200).json ({
        success: true,
        message: 'Profile retrieved successfully',
        data: profile,
      });
    } catch (error) {
      next (error);
    }
  }

  async createProfile (req, res, next) {
    try {
      const profile = await profileService.createProfile (
        req.user.userId,
        req.body
      );

      res.status (201).json ({
        success: true,
        message: 'Profile created successfully',
        data: profile,
      });
    } catch (error) {
      next (error);
    }
  }

  // async updateProfile(req, res, next) {
  //     try {
  //         const profile = await profileService.updateProfile(req.user.userId,req.body);

  //         res.status(200).json({
  //             success: true,
  //             message: 'Profile updated successfully',
  //             data: profile
  //         });

  //     } catch (error) {
  //         next(error);
  //     }
  // }

  async updateProfile (req, res, next) {
    try {
      const profile = await profileService.saveProfile (
        req.user.userId,
        req.body,
        req.files
      );

      res.status (200).json ({
        success: true,
        message: 'Profile updated successfully',
        data: profile,
      });
    } catch (error) {
      next (error);
    }
  }

  async getPublicProfile (req, res, next) {
    try {
      const profile = await profileService.getPublicProfile (
        req.params.username
      );

      res.status (200).json ({
        success: true,
        message: 'Profile retrieved successfully',
        data: profile,
      });
    } catch (error) {
      next (error);
    }
  }

  async uploadImage (req, res, next) {
    try {
      const profile = await profileService.setProfileImage (
        req.user.userId,
        req.file
      );

      res.status (200).json ({
        success: true,
        message: 'Profile image updated successfully',
        data: profile,
      });
    } catch (error) {
      next (error);
    }
  }

  async deleteImage (req, res, next) {
    try {
      const profile = await profileService.deleteProfileImage (req.user.userId);

      res.status (200).json ({
        success: true,
        message: 'Profile image removed successfully',
        data: profile,
      });
    } catch (error) {
      next (error);
    }
  }
}

module.exports = new ProfileController ();
