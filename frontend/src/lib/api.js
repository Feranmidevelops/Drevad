const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

// The access token lives in memory only (never localStorage/sessionStorage),
// so it can't be read by an XSS payload that persists across reloads. It's
// re-derived from the httpOnly refresh cookie via attemptRefresh() on mount.
let accessToken = null;

export function getAccessToken() {
  return accessToken;
}

export function setAccessToken(token) {
  accessToken = token;
}

export class ApiError extends Error {
  constructor(message, status, issues) {
    super(message);
    this.status = status;
    this.issues = issues;
  }
}

function readCookie(name) {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

let refreshPromise = null;

// Cookie-authenticated (no Bearer header) - the CSRF header is read from the
// non-httpOnly drevad_csrf cookie set alongside the refresh cookie. Callers
// that overlap (e.g. two 401s at once) share one in-flight request.
export function attemptRefresh() {
  if (!refreshPromise) {
    refreshPromise = fetch(`${BASE_URL}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'x-csrf-token': readCookie('drevad_csrf') || '' },
    })
      .then(async (res) => {
        if (!res.ok) {
          accessToken = null;
          return null;
        }
        const data = await res.json();
        accessToken = data.accessToken;
        return data.accessToken;
      })
      .catch(() => {
        accessToken = null;
        return null;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export async function logoutRequest() {
  await fetch(`${BASE_URL}/auth/logout`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'x-csrf-token': readCookie('drevad_csrf') || '' },
  }).catch(() => {});
  accessToken = null;
}

async function request(path, { method = 'GET', body, auth = true, _retried = false } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth && accessToken) headers.Authorization = `Bearer ${accessToken}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    credentials: 'include',
    body: body ? JSON.stringify(body) : undefined,
  });

  // A 401 on an authenticated call likely means the 15-minute access token
  // expired - try one silent refresh-and-retry before surfacing it as a
  // real error. Skip for the refresh/login calls themselves to avoid a loop.
  if (res.status === 401 && auth && !_retried && path !== '/auth/refresh') {
    const newToken = await attemptRefresh();
    if (newToken) {
      return request(path, { method, body, auth, _retried: true });
    }
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new ApiError(data.error || 'Request failed', res.status, data.issues);
  }

  return data;
}

async function upload(path, formData, { _retried = false } = {}) {
  const headers = {};
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

  const res = await fetch(`${BASE_URL}${path}`, { method: 'POST', headers, credentials: 'include', body: formData });

  if (res.status === 401 && !_retried) {
    const newToken = await attemptRefresh();
    if (newToken) {
      return upload(path, formData, { _retried: true });
    }
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new ApiError(data.error || 'Upload failed', res.status, data.issues);
  }

  return data;
}

export const api = {
  get: (path) => request(path),
  post: (path, body, opts) => request(path, { method: 'POST', body, ...opts }),
  put: (path, body) => request(path, { method: 'PUT', body }),
  patch: (path, body) => request(path, { method: 'PATCH', body }),
  delete: (path) => request(path, { method: 'DELETE' }),
  upload,
};
