import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { generateInviteToken, hashInviteToken } from '../utils/inviteToken.js';
import {
  createInviteRecord,
  findPendingInviteByTokenHash,
  markInviteAccepted,
  listInvites as listInviteRecords,
} from '../services/invite.service.js';
import { findUserByEmail, createUser } from '../services/user.service.js';
import { signToken } from '../utils/jwt.js';

const SALT_ROUNDS = 12;
const INVITE_TTL_DAYS = 7;

// Only sales_admin / finance_admin can be granted via invite for now.
// super_admin accounts are provisioned out-of-band (see scripts/create-super-admin.js)
// so that admin status can never be self-escalated through the API.
export const createInviteSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  role: z.enum(['sales_admin', 'finance_admin']),
});

export const acceptInviteSchema = z.object({
  token: z.string().min(1),
  name: z.string().trim().min(2).max(100),
  password: z.string().min(8).max(72),
});

// POST /api/admin/invites (super_admin only)
export async function createInvite(req, res, next) {
  try {
    const { email, role } = req.body;

    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return res.status(409).json({ error: 'A user with that email already has an account' });
    }

    const { raw, hash } = generateInviteToken();
    const expiresAt = new Date(Date.now() + INVITE_TTL_DAYS * 24 * 60 * 60 * 1000).toISOString();

    const invite = await createInviteRecord({
      email,
      role,
      invitedBy: req.user.id,
      tokenHash: hash,
      expiresAt,
    });

    // No email service is wired up yet, so the raw token is returned directly.
    // Once an email provider is added, send `raw` via email instead of in the response.
    res.status(201).json({
      invite,
      inviteToken: raw,
      acceptUrl: `${process.env.CLIENT_ORIGIN}/admin/accept-invite?token=${raw}`,
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/admin/invites (super_admin only)
export async function listInvites(req, res, next) {
  try {
    const invites = await listInviteRecords();
    res.json({ invites });
  } catch (err) {
    next(err);
  }
}

// POST /api/admin/invites/accept (public - invitee has no account yet)
export async function acceptInvite(req, res, next) {
  try {
    const { token, name, password } = req.body;
    const tokenHash = hashInviteToken(token);

    const invite = await findPendingInviteByTokenHash(tokenHash);
    if (!invite) {
      return res.status(400).json({ error: 'Invite is invalid, expired, or already used' });
    }

    const existingUser = await findUserByEmail(invite.email);
    if (existingUser) {
      return res.status(409).json({ error: 'A user with that email already has an account' });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await createUser({ name, email: invite.email, passwordHash, role: invite.role });
    await markInviteAccepted(invite.id);

    const jwtToken = signToken({ id: user.id, email: user.email, role: user.role, name: user.name });
    res.status(201).json({ token: jwtToken, user });
  } catch (err) {
    next(err);
  }
}
