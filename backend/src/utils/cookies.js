const REFRESH_COOKIE_NAME = 'drevad_refresh';
const CSRF_COOKIE_NAME = 'drevad_csrf';
const AUTH_COOKIE_PATH = '/api/auth';

const REFRESH_TTL_DAYS = Number(process.env.REFRESH_TOKEN_TTL_DAYS || 30);
const SAME_SITE = process.env.COOKIE_SAMESITE || 'lax';
const REFRESH_MAX_AGE_MS = REFRESH_TTL_DAYS * 24 * 60 * 60 * 1000;

// secure:true works over plain http://localhost in every major browser (the
// "localhost exemption"), so this doesn't need an env-gated fallback for dev.
function baseCookieOptions() {
  return { secure: true, sameSite: SAME_SITE, path: AUTH_COOKIE_PATH };
}

export function setRefreshCookie(res, token) {
  res.cookie(REFRESH_COOKIE_NAME, token, {
    ...baseCookieOptions(),
    httpOnly: true,
    maxAge: REFRESH_MAX_AGE_MS,
  });
}

export function clearRefreshCookie(res) {
  res.clearCookie(REFRESH_COOKIE_NAME, { ...baseCookieOptions(), httpOnly: true });
}

export function getRefreshCookie(req) {
  return req.cookies?.[REFRESH_COOKIE_NAME];
}

// Deliberately NOT httpOnly - the frontend reads this to echo it back as the
// x-csrf-token header (the double-submit pattern only works if JS can read it).
export function setCsrfCookie(res, token) {
  res.cookie(CSRF_COOKIE_NAME, token, {
    ...baseCookieOptions(),
    httpOnly: false,
    maxAge: REFRESH_MAX_AGE_MS,
  });
}

export function clearCsrfCookie(res) {
  res.clearCookie(CSRF_COOKIE_NAME, { ...baseCookieOptions(), httpOnly: false });
}

export { REFRESH_COOKIE_NAME, CSRF_COOKIE_NAME };
