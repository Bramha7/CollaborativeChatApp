export function notFoundHandler(_req, res, _next) {
  res.status(404).json({ message: 'Resource not found' });
}

export function errorHandler(err, _req, res, _next) {
  console.error(err);
  const status = err.statusCode ?? 500;
  res.status(status).json({
    message: err.message ?? 'Internal server error',
    details: err.details,
  });
}
