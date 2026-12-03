
var express = require('express');
var router = express.Router();

const profileRoutes = require('./profileRoutes');

router.get('/', function(req, res) {
    res.json({
        success: true,
        message: 'Portfolio API is running!'
    });
});

router.use('/profile', profileRoutes);


module.exports = router;
