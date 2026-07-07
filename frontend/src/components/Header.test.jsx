import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { vi } from 'vitest';

vi.mock('react-router-dom', () => ({
  Link: ({ children, to }) => <a href={to}>{children}</a>,
  useNavigate: () => vi.fn(),
  useSearchParams: () => [new URLSearchParams()],
}));
vi.mock('../context/AuthContext', () => ({ useAuth: () => ({ user: null, logout: vi.fn() }) }));
vi.mock('../context/CartContext', () => ({ useCart: () => ({ itemCount: 0 }) }));
vi.mock('../context/WishlistContext', () => ({ useWishlist: () => ({ itemCount: 0 }) }));

import Header from './Header';

// Regression lock for the Phase 1 mobile-responsiveness fix: below `md` the
// nav collapses behind a hamburger that must actually open/close a panel,
// not just be a decorative icon.
describe('Header mobile menu', () => {
  it('toggles the mobile nav panel when the hamburger is clicked', () => {
    render(<Header />);

    expect(screen.getAllByPlaceholderText('Search here')).toHaveLength(1);
    expect(screen.getByLabelText('Open menu')).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Open menu'));

    expect(screen.getAllByPlaceholderText('Search here')).toHaveLength(2);
    expect(screen.getByLabelText('Close menu')).toBeInTheDocument();
  });
});
