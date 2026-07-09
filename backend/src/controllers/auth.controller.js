import bcrypt from 'bcryptjs';
import { z } from 'zod';
import {
  findUserByEmail,
  findUserById,
  findUserByIdWithHash,
  createUser,
  updateUserName,
  updateUserPassword,
} from '../services/user.service.js';
import {
  createRefreshToken,
  findValidRefreshToken,
  deleteRefreshTokenById,
  deleteAllRefreshTokensForUser,
} from '../services/refreshToken.service.js';
import {
  invalidatePendingResetTokens,
  createResetToken,
  findPendingResetByTokenHash,
  markResetTokenUsed,
} from '../services/passwordReset.service.js';
import { signAccessToken } from '../utils/jwt.js';
import { generateSecureToken, hashSecureToken, randomToken } from '../utils/secureToken.js';
import { setRefreshCookie, clearRefreshCookie, getRefreshCookie, setCsrfCookie, clearCsrfCookie } from '../utils/cookies.js';
import { sendPasswordResetEmail } from '../services/email.service.js';

const SALT_ROUNDS = 12;
const REFRESH_TTL_DAYS = Number(process.env.REFRESH_TOKEN_TTL_DAYS || 30);
const RESET_TTL_MINUTES = 60;

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(72),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(100),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(72),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(8).max(72),
});

// Issues a fresh session for a user: a short-lived access token returned in
// the JSON body (kept in memory on the frontend, never localStorage), plus a
// rotating refresh token in an httpOnly cookie and its CSRF double-submit
// pair. Shared by register/login/acceptInvite so all three ways of getting
// an account are session-equivalent.
export async function issueSession(res, user) {
  const accessToken = signAccessToken({ id: user.id, email: user.email, role: user.role, name: user.name });

  const { raw: refreshRaw, hash: refreshHash } = generateSecureToken();
  const expiresAt = new Date(Date.now() + REFRESH_TTL_DAYS * 24 * 60 * 60 * 1000).toISOString();
  await createRefreshToken({ userId: user.id, tokenHash: refreshHash, expiresAt });

  setRefreshCookie(res, refreshRaw);
  setCsrfCookie(res, randomToken());

  return { accessToken, user: { id: user.id, name: user.name, email: user.email, role: user.role } };
}

// Public sign-up always creates a plain 'user' account - admin roles can
// only be granted via an accepted invite (see admin.controller.js).
//
// Deliberately does NOT issue a session - the frontend sends the user to
// /login to sign in with the credentials they just created, rather than
// auto-logging them in here.
export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;

    const existing = await findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ error: 'An account with that email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await createUser({ name, email, passwordHash, role: 'user' });

    res.status(201).json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    res.json(await issueSession(res, user));
  } catch (err) {
    next(err);
  }
}

const ADMIN_ROLES = ['super_admin', 'sales_admin', 'finance_admin'];

// POST /auth/admin-login - a separate, stricter entry point for the admin
// dashboard. Credentials are checked identically to normal login, but a
// valid non-admin account is rejected here rather than being signed in -
// the regular /login endpoint is untouched and still works for everyone,
// admins included.
export async function adminLogin(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (!ADMIN_ROLES.includes(user.role)) {
      return res.status(403).json({ error: 'Access denied. Admins only.' });
    }

    res.json(await issueSession(res, user));
  } catch (err) {
    next(err);
  }
}

// POST /auth/refresh - cookie-authenticated (no Bearer header), so it's
// gated by requireCsrf at the route level. Rotates the refresh token on
// every use: the old one is deleted and a new one issued, so a stolen
// cookie that gets used once locks out the legitimate holder's next refresh
// rather than silently coexisting with it.
export async function refresh(req, res, next) {
  try {
    const rawToken = getRefreshCookie(req);
    if (!rawToken) return res.status(401).json({ error: 'No refresh token' });

    const tokenHash = hashSecureToken(rawToken);
    const record = await findValidRefreshToken(tokenHash);
    if (!record) {
      clearRefreshCookie(res);
      clearCsrfCookie(res);
      return res.status(401).json({ error: 'Invalid or expired refresh token' });
    }
    await deleteRefreshTokenById(record.id);

    const user = await findUserById(record.user_id);
    if (!user) {
      clearRefreshCookie(res);
      clearCsrfCookie(res);
      return res.status(401).json({ error: 'Invalid or expired refresh token' });
    }

    res.json(await issueSession(res, user));
  } catch (err) {
    next(err);
  }
}

// POST /auth/logout - revokes the session server-side (deletes the
// refresh_tokens row) rather than only clearing client state, so a stolen
// cookie can't be replayed after the user thinks they've logged out.
export async function logout(req, res, next) {
  try {
    const rawToken = getRefreshCookie(req);
    if (rawToken) {
      const record = await findValidRefreshToken(hashSecureToken(rawToken));
      if (record) await deleteRefreshTokenById(record.id);
    }
    clearRefreshCookie(res);
    clearCsrfCookie(res);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function me(req, res, next) {
  try {
    const user = await findUserById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const user = await updateUserName(req.user.id, req.body.name);
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

export async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await findUserByIdWithHash(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const valid = await bcrypt.compare(currentPassword, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }

    const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
    await updateUserPassword(user.id, passwordHash);

    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

// POST /auth/forgot-password - always returns the same message regardless
// of whether the email is registered, and any email-send failure is caught
// internally (not rethrown), so the response shape can never be used to
// enumerate which addresses have accounts.
export async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;
    const user = await findUserByEmail(email);

    if (user) {
      await invalidatePendingResetTokens(user.id);
      const { raw, hash } = generateSecureToken();
      const expiresAt = new Date(Date.now() + RESET_TTL_MINUTES * 60 * 1000).toISOString();
      await createResetToken({ userId: user.id, tokenHash: hash, expiresAt });

      const resetUrl = `${process.env.CLIENT_ORIGIN}/reset-password?token=${raw}`;
      await sendPasswordResetEmail({ to: user.email, resetUrl }).catch((err) => {
        console.error('Failed to send password reset email:', err.message);
      });
    }

    res.json({ message: 'If an account exists for that email, a password reset link has been sent.' });
  } catch (err) {
    next(err);
  }
}

// POST /auth/reset-password - resetting the password kills every existing
// session for the account (all refresh_tokens rows deleted), so a
// compromised session can't outlive the reset that was meant to shut it down.
export async function resetPassword(req, res, next) {
  try {
    const { token, password } = req.body;
    const resetRecord = await findPendingResetByTokenHash(hashSecureToken(token));
    if (!resetRecord) {
      return res.status(400).json({ error: 'Reset link is invalid or has expired' });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    await updateUserPassword(resetRecord.user_id, passwordHash);
    await markResetTokenUsed(resetRecord.id);
    await deleteAllRefreshTokensForUser(resetRecord.user_id);

    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
