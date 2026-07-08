import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CartProvider, useCart } from './CartContext';

vi.mock('./AuthContext', () => ({ useAuth: () => ({ user: { id: 'user-1' } }) }));
vi.mock('../lib/api', () => ({ api: { get: vi.fn(), post: vi.fn() } }));

import { api } from '../lib/api';

function Consumer() {
  const { discount, discountedTax, discountedTotal, applyCoupon } = useCart();
  return (
    <div>
      <span data-testid="discount">{discount}</span>
      <span data-testid="tax">{discountedTax}</span>
      <span data-testid="total">{discountedTotal}</span>
      <button onClick={() => applyCoupon('BIG10')}>apply</button>
    </div>
  );
}

// Money-critical logic: discount/tax/total are computed client-side for
// preview purposes only (the order function re-derives and clamps them
// again server-side at checkout), but a broken clamp here would show the
// shopper a wrong total before they ever reach the server-authoritative check.
describe('CartContext discount math', () => {
  beforeEach(() => vi.clearAllMocks());

  it('has zero discount and normal tax/total with no coupon applied', async () => {
    api.get.mockResolvedValue({ items: [], subtotal: 100, shipping: 5 });
    render(
      <CartProvider>
        <Consumer />
      </CartProvider>
    );

    await waitFor(() => expect(screen.getByTestId('discount').textContent).toBe('0'));
    expect(screen.getByTestId('tax').textContent).toBe('10');
    expect(screen.getByTestId('total').textContent).toBe('115');
  });

  it('clamps a coupon discount so it never exceeds the subtotal', async () => {
    api.get.mockResolvedValue({ items: [{ id: 1 }], subtotal: 20, shipping: 5 });
    api.post.mockResolvedValue({ discount: 50, valid: true });
    render(
      <CartProvider>
        <Consumer />
      </CartProvider>
    );
    await waitFor(() => expect(api.get).toHaveBeenCalledWith('/cart'));

    fireEvent.click(screen.getByText('apply'));

    await waitFor(() => expect(screen.getByTestId('discount').textContent).toBe('20'));
    expect(screen.getByTestId('tax').textContent).toBe('0');
    expect(screen.getByTestId('total').textContent).toBe('5');
  });
});
