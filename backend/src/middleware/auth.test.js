import { describe, it, expect, vi } from 'vitest';
import { requireAuth, requireAdmin, requireSuperAdmin, requireRole } from './auth.js';
import { signAccessToken } from '../utils/jwt.js';

function mockRes() {
  return { status: vi.fn().mockReturnThis(), json: vi.fn() };
}

describe('requireAuth', () => {
  it('rejects a missing Authorization header', () => {
    const req = { headers: {} };
    const res = mockRes();
    const next = vi.fn();

    requireAuth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('rejects a malformed/invalid token', () => {
    const req = { headers: { authorization: 'Bearer not-a-real-token' } };
    const res = mockRes();
    const next = vi.fn();

    requireAuth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('attaches the decoded payload to req.user and calls next for a valid token', () => {
    const token = signAccessToken({ id: 'user-1', email: 'a@b.com', role: 'user', name: 'A' });
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = mockRes();
    const next = vi.fn();

    requireAuth(req, res, next);

    expect(next).toHaveBeenCalledOnce();
    expect(req.user).toMatchObject({ id: 'user-1', role: 'user' });
  });
});

describe('requireAdmin', () => {
  it.each(['super_admin', 'sales_admin', 'finance_admin'])('allows role %s', (role) => {
    const req = { user: { role } };
    const res = mockRes();
    const next = vi.fn();

    requireAdmin(req, res, next);

    expect(next).toHaveBeenCalledOnce();
    expect(res.status).not.toHaveBeenCalled();
  });

  it('rejects a plain user', () => {
    const req = { user: { role: 'user' } };
    const res = mockRes();
    const next = vi.fn();

    requireAdmin(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });
});

describe('requireSuperAdmin', () => {
  it('rejects sales_admin/finance_admin, only allows super_admin', () => {
    const res1 = mockRes();
    requireSuperAdmin({ user: { role: 'sales_admin' } }, res1, vi.fn());
    expect(res1.status).toHaveBeenCalledWith(403);

    const next = vi.fn();
    requireSuperAdmin({ user: { role: 'super_admin' } }, mockRes(), next);
    expect(next).toHaveBeenCalledOnce();
  });
});

describe('requireRole', () => {
  it('allows only the listed roles', () => {
    const gate = requireRole('super_admin', 'finance_admin');

    const allowed = vi.fn();
    gate({ user: { role: 'finance_admin' } }, mockRes(), allowed);
    expect(allowed).toHaveBeenCalledOnce();

    const res = mockRes();
    gate({ user: { role: 'sales_admin' } }, res, vi.fn());
    expect(res.status).toHaveBeenCalledWith(403);
  });
});
