export default function errorHandler(error, _req, res, _next) {
  const status = error.status || 500;
  res.status(status).json({ error: status === 500 ? 'Something went wrong' : error.message });
}
