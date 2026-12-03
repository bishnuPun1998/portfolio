const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },

    title: {
        type: String,
        required: true,
        trim: true
    },

    tagline: {
        type: String,
        trim: true
    },

    about: {
        type: String,
        trim: true
    },

    email: {
        type: String,
        trim: true,
        lowercase: true
    },

    phone: {
        type: String,
        trim: true
    },

    location: {
        type: String,
        trim: true
    },

    profileImage: {
        type: String
    },

    resumeUrl: {
        type: String
    },

    socialLinks: {
        github: String,
        linkedin: String,
        portfolio: String,
        twitter: String
    }

}, {
    timestamps: true
});

module.exports = mongoose.model('Profile', profileSchema);