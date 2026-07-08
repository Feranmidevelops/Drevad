export function notFound(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  console.error(err);
  const status = err.status || 500;
  // Unexpected 5xx errors (raw Supabase/Postgres failures, bugs) are masked
  // in production so internal details never reach a client - the full error
  // is still logged above. Deliberate 4xx client errors are unaffected since
  // every controller already short-circuits those with its own res.json().
  const isMaskedServerError = status >= 500 && process.env.NODE_ENV === 'production';
  const message = isMaskedServerError ? 'Something went wrong' : err.message || 'Internal server error';
  res.status(status).json({ error: message });
}
