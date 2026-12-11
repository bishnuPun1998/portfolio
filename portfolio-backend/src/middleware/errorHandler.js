
const errorHandler = (err, req, res, next) => {

    console.error(err.stack);

    let statusCode = err.statusCode || 500;
    let message = err.message || 'Internal server error';
    let field = err.field;

    // Mongoose validation error -> 400 with the first failing field
    if (err.name === 'ValidationError') {
        statusCode = 400;
        field = Object.keys(err.errors)[0];
        message = err.errors[field]?.message || 'Validation failed';
    }

    // Duplicate key (unique index) -> 409
    if (err.code === 11000) {
        statusCode = 409;
        field = Object.keys(err.keyPattern || {})[0];
        message = `This ${field || 'value'} is already in use`;
    }

    // Invalid ObjectId -> 400
    if (err.name === 'CastError') {
        statusCode = 400;
        message = `Invalid ${err.path}`;
    }

    res.status(statusCode).json({
        success: false,
        message: statusCode === 500 && process.env.NODE_ENV === 'production'
            ? 'Internal server error'
            : message,
        ...(field && { field })
    });
};

module.exports = errorHandler;