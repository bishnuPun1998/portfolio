const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({

    title: {
        type: String,
        required: true,
        trim: true
    },

    slug: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    description: {
        type: String,
        required: true,
        trim: true
    },

    fullDescription: {
        type: String,
        trim: true
    },

    category: {
        type: String,
        required: true,
        trim: true
    },

    technologies: [{
        type: String,
        trim: true
    }],

    features: [{
        type: String,
        trim: true
    }],

    liveUrl: {
        type: String,
        trim: true
    },

    githubUrl: {
        type: String,
        trim: true
    },

    thumbnail: {
        type: String,
        default: null
    },

    gallery: [{
        type: String
    }],

    startDate: {
        type: Date
    },

    completionDate: {
        type: Date
    },

    status: {
        type: String,
        enum: ['Planning', 'In Progress', 'Completed', 'On Hold'],
        default: 'Planning'
    },

    isFeatured: {
        type: Boolean,
        default: false
    },

    displayOrder: {
        type: Number,
        default: 0
    }

}, {
    timestamps: true
});

projectSchema.pre('validate', function () {
    if (
        this.startDate &&
        this.completionDate &&
        this.completionDate < this.startDate
    ) {
        this.invalidate(
            'completionDate',
            'Completion date cannot be before start date'
        );
    }
});

module.exports = mongoose.model('Project', projectSchema);