import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { findUserByEmail, findUserById, createUser } from '../services/user.service.js';
import { signToken } from '../utils/jwt.js';

const SALT_ROUNDS = 12;

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(72),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

function toAuthResponse(user) {
  const token = signToken({ id: user.id, email: user.email, role: user.role, name: user.name });
  return { token, user: { id: user.id, name: user.name, email: user.email, role: user.role } };
}

// Public sign-up always creates a plain 'user' account - admin roles can
// only be granted via an accepted invite (see admin.controller.js).
export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;

    const existing = await findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ error: 'An account with that email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await createUser({ name, email, passwordHash, role: 'user' });

    res.status(201).json(toAuthResponse(user));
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

    res.json(toAuthResponse(user));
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
