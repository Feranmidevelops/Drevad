import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../components/Header', () => ({ default: () => <div>Header</div> }));
vi.mock('../context/AuthContext', () => ({ useAuth: () => ({ user: null }) }));
vi.mock('../context/CartContext', () => ({ useCart: () => ({ addToCart: vi.fn() }) }));
vi.mock('../context/WishlistContext', () => ({
  useWishlist: () => ({ isWishlisted: () => false, addToWishlist: vi.fn(), removeFromWishlist: vi.fn() }),
}));
vi.mock('../context/ToastContext', () => ({ useToast: () => ({ success: vi.fn(), error: vi.fn() }) }));
vi.mock('../context/ConfirmContext', () => ({ useConfirm: () => vi.fn().mockResolvedValue(true) }));
vi.mock('react-router-dom', () => ({
  useParams: () => ({ id: 'prod-1' }),
  useNavigate: () => vi.fn(),
  Link: ({ children, to }) => <a href={to}>{children}</a>,
}));
vi.mock('../lib/api', () => ({ api: { get: vi.fn() } }));

import { api } from '../lib/api';
import ProductDetailPage from './ProductDetails';

// Regression lock for the Phase 1 fix: a failed fetch used to leave `product`
// as null forever, indistinguishable from "still loading" - it must now
// resolve to a distinct error state with a retry action instead of hanging.
describe('ProductDetailPage loading/error states', () => {
  beforeEach(() => vi.clearAllMocks());

  it('shows an error state with a retry button when the fetch fails, instead of loading forever', async () => {
    api.get.mockRejectedValue(new Error('network down'));

    render(<ProductDetailPage />);

    await waitFor(() => expect(screen.getByText(/couldn't load this product/i)).toBeInTheDocument());
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
  });

  it('renders the product once the fetch succeeds', async () => {
    api.get.mockImplementation((path) => {
      if (path === '/products/prod-1') {
        return Promise.resolve({
          product: {
            id: 'prod-1',
            name: 'Widget',
            price: 9.99,
            quantity: 3,
            rating: 4,
            reviews_count: 2,
            category: 'Electronics',
          },
        });
      }
      if (path === '/products/prod-1/reviews') return Promise.resolve({ reviews: [] });
      if (path === '/products') return Promise.resolve({ products: [] });
      return Promise.reject(new Error(`unexpected path ${path}`));
    });

    render(<ProductDetailPage />);

    await waitFor(() => expect(screen.getByRole('heading', { name: 'Widget' })).toBeInTheDocument());
  });
});
