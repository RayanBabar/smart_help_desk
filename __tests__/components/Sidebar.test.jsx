import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Sidebar from '@/app/components/Sidebar';

const mockPush = jest.fn();
const mockRefresh = jest.fn();

jest.mock('next/navigation', () => ({
  usePathname: jest.fn(() => '/user/dashboard'),
  useRouter: jest.fn(() => ({
    push: mockPush,
    refresh: mockRefresh,
  })),
}));

global.fetch = jest.fn();

describe('Sidebar Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should return null if user is not provided', () => {
    const { container } = render(<Sidebar user={null} />);
    expect(container.firstChild).toBeNull();
  });

  test('should render user role links and submission CTA button', () => {
    const user = { name: 'Student Test', role: 'user' };
    render(<Sidebar user={user} />);

    expect(screen.getByText('Smart HelpDesk')).toBeInTheDocument();
    expect(screen.getByText('New Request')).toBeInTheDocument();
    expect(screen.getByText('My Tickets')).toBeInTheDocument();
    expect(screen.getByText('Submit New Ticket')).toBeInTheDocument();
  });

  test('should render staff role link without admin or user items', () => {
    const user = { name: 'Staff Test', role: 'staff' };
    render(<Sidebar user={user} />);

    expect(screen.getByText('My Assigned Tickets')).toBeInTheDocument();
    expect(screen.queryByText('New Request')).toBeNull();
    expect(screen.queryByText('Users Directory')).toBeNull();
  });

  test('should render admin role link and Users Directory', () => {
    const user = { name: 'Admin Test', role: 'admin' };
    render(<Sidebar user={user} />);

    expect(screen.getByText('All Tickets')).toBeInTheDocument();
    expect(screen.getByText('Users Directory')).toBeInTheDocument();
    expect(screen.queryByText('New Request')).toBeNull();
  });

  test('should call logout API and navigate to login on logout click', async () => {
    const user = { name: 'Student Test', role: 'user' };
    global.fetch.mockResolvedValueOnce({ ok: true });

    render(<Sidebar user={user} />);
    const logoutBtn = screen.getByText('Log Out');
    fireEvent.click(logoutBtn);

    expect(global.fetch).toHaveBeenCalledWith('/api/auth/logout', { method: 'POST' });
    await waitFor(() => {
      expect(mockRefresh).toHaveBeenCalled();
      expect(mockPush).toHaveBeenCalledWith('/login');
    });
  });
});
