import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../services/order.service.js', () => ({
  createOrderFromCart: vi.fn(),
  getOrderById: vi.fn(),
}));

const orderService = await import('../services/order.service.js');
const { createOrder } = await import('./order.controller.js');

function mockRes() {
  return { status: vi.fn().mockReturnThis(), json: vi.fn() };
}

// These messages come from RAISE EXCEPTION in create_order_from_cart (SQL) -
// createOrder pattern-matches on err.message since Postgres surfaces them as
// plain exceptions, not typed errors.
describe('createOrder error mapping', () => {
  const req = { user: { id: 'user-1' }, body: {} };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('maps an empty-cart failure to 409', async () => {
    orderService.createOrderFromCart.mockRejectedValue(new Error('Cart is empty'));
    const res = mockRes();
    const next = vi.fn();

    await createOrder(req, res, next);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(next).not.toHaveBeenCalled();
  });

  it('maps an insufficient-stock failure to 409', async () => {
    orderService.createOrderFromCart.mockRejectedValue(new Error('Insufficient stock for Widget'));
    const res = mockRes();
    const next = vi.fn();

    await createOrder(req, res, next);

    expect(res.status).toHaveBeenCalledWith(409);
  });

  it('maps a coupon failure to 400', async () => {
    orderService.createOrderFromCart.mockRejectedValue(new Error('Coupon has expired'));
    const res = mockRes();
    const next = vi.fn();

    await createOrder(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('passes an unrecognized failure to next() as a 500', async () => {
    const err = new Error('relation "public.orders" does not exist');
    orderService.createOrderFromCart.mockRejectedValue(err);
    const res = mockRes();
    const next = vi.fn();

    await createOrder(req, res, next);

    expect(res.status).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(err);
  });

  it('creates the order and returns 201 on success', async () => {
    orderService.createOrderFromCart.mockResolvedValue('order-1');
    orderService.getOrderById.mockResolvedValue({ id: 'order-1' });
    const res = mockRes();
    const next = vi.fn();

    await createOrder(req, res, next);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({ order: { id: 'order-1' } });
  });
});
