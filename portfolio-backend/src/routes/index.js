var express = require ('express');
var router = express.Router ();

const profileRoutes = require ('./profileRoutes');
const experienceRoutes = require ('./experienceRoutes');
const projectRoutes = require ('./projectRoutes');
const skillRoutes = require ('./skillRoutes');
const educationRoutes = require ('./educationRoutes');
const certificateRoutes = require ('./certificateRoutes');
const authRoutes = require ('./authRoutes');
const messageRoutes = require ('./messageRoutes');
const notificationRoutes = require ('./notificationRoutes');
const settingRoutes = require('./settingRoutes');
const publicRoutes = require ('./publicRoutes');



router.get ('/', function (req, res) {
  res.json ({
    success: true,
    message: 'Portfolio API is running!',
  });
});

router.use ('/profile', profileRoutes);
router.use ('/experiences', experienceRoutes);
router.use ('/projects', projectRoutes);
router.use ('/skills', skillRoutes);
router.use ('/education', educationRoutes);
router.use ('/certificates', certificateRoutes);
router.use ('/auth', authRoutes);
router.use ('/messages', messageRoutes);
router.use ('/notifications', notificationRoutes);
router.use('/settings', settingRoutes);
router.use ('/public', publicRoutes);



module.exports = router;
