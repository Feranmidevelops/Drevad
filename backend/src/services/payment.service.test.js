import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../config/supabase.js', () => ({
  supabase: { from: vi.fn(), rpc: vi.fn() },
}));
vi.mock('./order.service.js', () => ({ getOrderById: vi.fn(), notifyOrderPlaced: vi.fn() }));

const { supabase } = await import('../config/supabase.js');
const { getOrderById, notifyOrderPlaced } = await import('./order.service.js');
const paymentService = await import('./payment.service.js');

function mockUpdateChain(result) {
  const chain = {
    update: vi.fn(() => chain),
    eq: vi.fn(() => chain),
    select: vi.fn(() => chain),
    maybeSingle: vi.fn(() => Promise.resolve(result)),
  };
  return chain;
}

function mockSelectChain(result) {
  const chain = {
    select: vi.fn(() => chain),
    eq: vi.fn(() => chain),
    maybeSingle: vi.fn(() => Promise.resolve(result)),
  };
  return chain;
}

describe('initializePayment', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.PAYSTACK_PUBLIC_KEY = 'pk_test_123';
  });

  it('rejects an order that does not belong to the requesting user', async () => {
    getOrderById.mockResolvedValue({
      id: 'order-1',
      user_id: 'someone-else',
      payment_method: 'card',
      payment_status: 'pending',
      total: 100,
    });

    await expect(paymentService.initializePayment('order-1', 'user-1')).rejects.toThrow('Order not found');
  });

  it('rejects a pay-on-delivery order', async () => {
    getOrderById.mockResolvedValue({
      id: 'order-1',
      user_id: 'user-1',
      payment_method: 'delivery',
      payment_status: 'not_required',
      total: 100,
    });

    await expect(paymentService.initializePayment('order-1', 'user-1')).rejects.toThrow('does not require card payment');
  });

  it('rejects an order that is no longer awaiting payment', async () => {
    getOrderById.mockResolvedValue({
      id: 'order-1',
      user_id: 'user-1',
      payment_method: 'card',
      payment_status: 'paid',
      total: 100,
    });

    await expect(paymentService.initializePayment('order-1', 'user-1')).rejects.toThrow('not awaiting payment');
  });

  it('computes the kobo amount as a straight conversion of the order total (prices are native NGN)', async () => {
    getOrderById.mockResolvedValue({
      id: 'order-1',
      user_id: 'user-1',
      payment_method: 'card',
      payment_status: 'pending',
      total: 150,
      delivery_email: 'a@b.com',
    });
    supabase.from.mockReturnValue(mockUpdateChain({ data: { id: 'order-1' }, error: null }));

    const result = await paymentService.initializePayment('order-1', 'user-1');

    expect(result.amount).toBe(15000);
    expect(result.publicKey).toBe('pk_test_123');
    expect(result.email).toBe('a@b.com');
  });
});

describe('verifyAndSettle', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.PAYSTACK_SECRET_KEY = 'sk_test_123';
    vi.stubGlobal('fetch', vi.fn());
  });

  it('returns null for an unknown payment reference without calling Paystack', async () => {
    supabase.from.mockReturnValue(mockSelectChain({ data: null, error: null }));

    const result = await paymentService.verifyAndSettle('ref-unknown');

    expect(result).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('is an idempotent no-op for an order that is already settled', async () => {
    const order = { payment_reference: 'ref-1', payment_status: 'paid' };
    supabase.from.mockReturnValue(mockSelectChain({ data: order, error: null }));

    const result = await paymentService.verifyAndSettle('ref-1');

    expect(result).toEqual(order);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('marks the order failed when Paystack reports the transaction did not succeed', async () => {
    const order = { payment_reference: 'ref-1', payment_status: 'pending', total: 100, fx_rate_to_ngn: 1550 };
    supabase.from.mockReturnValue(mockSelectChain({ data: order, error: null }));
    fetch.mockResolvedValue({ json: () => Promise.resolve({ status: true, data: { status: 'abandoned' } }) });
    supabase.rpc.mockResolvedValue({ data: [{ ...order, payment_status: 'failed' }], error: null });

    const result = await paymentService.verifyAndSettle('ref-1');

    expect(supabase.rpc).toHaveBeenCalledWith('mark_order_failed', { p_payment_reference: 'ref-1' });
    expect(result.payment_status).toBe('failed');
  });

  // The single most important test in this file: a tampered/incorrect
  // amount must never be accepted as payment, even if Paystack's own
  // "status" field says success.
  it('marks the order failed when the verified amount does not match the expected charge', async () => {
    const order = { payment_reference: 'ref-1', payment_status: 'pending', total: 100, fx_rate_to_ngn: 1550 };
    supabase.from.mockReturnValue(mockSelectChain({ data: order, error: null }));
    fetch.mockResolvedValue({ json: () => Promise.resolve({ status: true, data: { status: 'success', amount: 1, id: 999 } }) });
    supabase.rpc.mockResolvedValue({ data: [{ ...order, payment_status: 'failed' }], error: null });

    const result = await paymentService.verifyAndSettle('ref-1');

    expect(supabase.rpc).toHaveBeenCalledWith('mark_order_failed', { p_payment_reference: 'ref-1' });
    expect(result.payment_status).toBe('failed');
  });

  it('marks the order paid when Paystack confirms success at exactly the expected amount, and fires the sale notification', async () => {
    const order = { id: 'order-1', payment_reference: 'ref-1', payment_status: 'pending', total: 100, fx_rate_to_ngn: 1550 };
    const paidOrder = { ...order, payment_status: 'paid' };
    const expectedKobo = 100 * 1550 * 100;
    supabase.from.mockReturnValue(mockSelectChain({ data: order, error: null }));
    fetch.mockResolvedValue({ json: () => Promise.resolve({ status: true, data: { status: 'success', amount: expectedKobo, id: 999 } }) });
    supabase.rpc.mockResolvedValue({ data: [paidOrder], error: null });
    getOrderById.mockResolvedValue({ ...paidOrder, items: [] });

    const result = await paymentService.verifyAndSettle('ref-1');

    expect(supabase.rpc).toHaveBeenCalledWith('mark_order_paid', {
      p_payment_reference: 'ref-1',
      p_gateway_transaction_id: '999',
    });
    expect(result.payment_status).toBe('paid');
    await vi.waitFor(() => expect(notifyOrderPlaced).toHaveBeenCalledWith({ ...paidOrder, items: [] }));
  });
});
