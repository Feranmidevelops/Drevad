import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';
import { signAccessToken } from '../utils/jwt.js';

const app = createApp();

function tokenFor(role) {
  return signAccessToken({ id: 'user-1', email: 'a@b.com', role, name: 'A' });
}

describe('coupon routes role gate', () => {
  it('rejects an unauthenticated request with 401', async () => {
    const res = await request(app).get('/api/coupons');
    expect(res.status).toBe(401);
  });

  it('rejects a plain shopper trying to list coupons with 403', async () => {
    const res = await request(app).get('/api/coupons').set('Authorization', `Bearer ${tokenFor('user')}`);
    expect(res.status).toBe(403);
  });

  it('rejects a plain shopper trying to create a coupon with 403', async () => {
    const res = await request(app)
      .post('/api/coupons')
      .set('Authorization', `Bearer ${tokenFor('user')}`)
      .send({ code: 'TEST10', discountType: 'percent', discountValue: 10 });
    expect(res.status).toBe(403);
  });
});
