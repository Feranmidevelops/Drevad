import jwt from 'jsonwebtoken';

const { JWT_SECRET, JWT_ACCESS_EXPIRES_IN } = process.env;

// Short-lived on purpose - the refresh_tokens table (see refreshToken.service.js)
// is what actually keeps a session alive across restarts.
export function signAccessToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_ACCESS_EXPIRES_IN || '15m' });
}

export function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}
