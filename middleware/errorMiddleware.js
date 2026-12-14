const errorHandler = (err, req, res, next) => {
  console.log(err);
  const statusCode = err.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message: err.statusCode ? err.message : 'Internal Server Error',
  });
};

export {errorHandler};
