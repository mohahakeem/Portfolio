export function notFound(_req, res) {
  res.status(404).json({ message: 'Endpoint not found.' });
}

export function errorHandler(error, _req, res, next) {
  if (res.headersSent) {
    return next(error);
  }
  if (error.name === 'ValidationError') {
    return res.status(400).json({ message: error.message });
  }
  if (error.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid content identifier.' });
  }
  if (error.code === 11000) {
    return res.status(409).json({ message: 'An account with that email already exists.' });
  }
  if (error.name === 'MulterError') {
    return res
      .status(400)
      .json({ message: error.code === 'LIMIT_FILE_SIZE' ? 'Files must be 8 MB or smaller.' : error.message });
  }
  if (error.status === 400) {
    return res.status(400).json({ message: error.message });
  }
  console.error(error);
  return res.status(500).json({ message: 'An unexpected server error occurred.' });
}
