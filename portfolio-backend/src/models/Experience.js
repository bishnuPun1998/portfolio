const mongoose = require('mongoose');

const experienceSchema = new mongoose.Schema({

    // Owner of this record. Every query is filtered by it.
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },

    company: {
        type: String,
        required: true,
        trim: true
    },

    position: {
        type: String,
        required: true,
        trim: true
    },

    employmentType: {
        type: String,
        enum: [
            'Full-time',
            'Part-time',
            'Internship',
            'Freelance',
            'Contract',
            'Self-employed'
        ],
        default: 'Full-time'
    },

    location: {
        type: String,
        trim: true
    },

    startDate: {
        type: Date,
        required: true
    },

    endDate: {
        type: Date,
        default: null
    },

    isCurrent: {
        type: Boolean,
        default: false
    },

    description: {
        type: String,
        trim: true
    },

    responsibilities: [{
        type: String,
        trim: true
    }],

    technologies: [{
        type: String,
        trim: true
    }],

    companyWebsite: {
        type: String,
        trim: true
    },

    displayOrder: {
        type: Number,
        default: 0
    }

}, {
    timestamps: true
});

// Fast "my experiences in display order" lookups
experienceSchema.index({ userId: 1, displayOrder: 1, startDate: -1 });

// Validate employment dates
experienceSchema.pre('validate', function () {

    if (this.isCurrent) {
        this.endDate = null;
    } else if (this.endDate && this.startDate &&
        this.endDate < this.startDate) {
        this.invalidate(
            'endDate',
            'End date cannot be before start date'
        );
    }
});

module.exports = mongoose.model('Experience', experienceSchema);