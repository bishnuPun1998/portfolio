var createError = require ('http-errors');
var express = require ('express');
var path = require ('path');
var cookieParser = require ('cookie-parser');
var logger = require ('morgan');
var cors = require ('cors');

var indexRouter = require ('./src/routes/index');

var app = express ();

const errorHandler = require ('./src/middleware/errorHandler');

// Middleware
app.use (
  cors ({
    origin: 'http://localhost:4200',
  })
);

app.use (logger ('dev'));
app.use (express.json ());
app.use (express.urlencoded ({extended: false}));
app.use (cookieParser ());

// Serve uploaded files
// app.use ('/uploads', express.static (path.join (__dirname, 'uploads')));
app.use ('/uploads', express.static (path.join (__dirname, 'src', 'uploads')));


// Routes
app.use ('/api', indexRouter);

// Register after all routes
app.use (errorHandler);
// 404 handler
app.use (function (req, res, next) {
  next (createError (404));
});

// Error handler
app.use (function (err, req, res, next) {
  res.status (err.status || 500).json ({
    success: false,
    message: err.message,
  });
});

module.exports = app;
