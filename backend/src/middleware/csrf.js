import { CSRF_COOKIE_NAME } from '../utils/cookies.js';

// Double-submit cookie check for the two cookie-authenticated endpoints
// (/auth/refresh, /auth/logout). Every other route authenticates via the
// Bearer header, which is inherently immune to CSRF, so nothing else needs this.
export function requireCsrf(req, res, next) {
  const cookieToken = req.cookies?.[CSRF_COOKIE_NAME];
  const headerToken = req.headers['x-csrf-token'];
  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    return res.status(403).json({ error: 'Invalid or missing CSRF token' });
  }
  next();
}
