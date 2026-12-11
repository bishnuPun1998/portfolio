const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({

    // Owner of this record. Every query is filtered by it.
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },

    title: {
        type: String,
        required: true,
        trim: true
    },

    // Unique per user (see compound index below), not across the whole app
    slug: {
        type: String,
        required: true,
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

// Two users can both have a project called "my-app"
projectSchema.index({ userId: 1, slug: 1 }, { unique: true });

// Fast "my projects in display order" lookups
projectSchema.index({ userId: 1, displayOrder: 1, createdAt: -1 });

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