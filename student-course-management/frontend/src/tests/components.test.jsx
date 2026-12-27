import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { Users } from 'lucide-react';
import StatCard from '../components/StatCard';
import SearchInput from '../components/SearchInput';
import EmptyState from '../components/EmptyState';
import Badge from '../components/Badge';
import ThemeToggle from '../components/ThemeToggle';
import { ThemeProvider } from '../context/ThemeContext';
import LoginPage from '../pages/LoginPage';
import { AuthProvider } from '../context/AuthContext';

// Mock matchMedia for ThemeProvider
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

describe('Frontend Reusable Components', () => {
  it('renders StatCard with title, value, and subtitle', () => {
    render(
      <StatCard
        title="Total Students"
        value={42}
        subtitle="Active accounts"
        icon={Users}
        color="indigo"
      />
    );
    expect(screen.getByText('Total Students')).toBeInTheDocument();
    expect(screen.getByText('42')).toBeInTheDocument();
    expect(screen.getByText('Active accounts')).toBeInTheDocument();
  });

  it('handles typing and clearing in SearchInput', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    const { rerender } = render(
      <SearchInput value="" onChange={handleChange} placeholder="Search students..." />
    );

    const input = screen.getByPlaceholderText('Search students...');
    await user.type(input, 'A');
    expect(handleChange).toHaveBeenCalledWith('A');

    rerender(<SearchInput value="Amina" onChange={handleChange} placeholder="Search students..." />);
    const clearBtn = screen.getByLabelText('Clear search');
    await user.click(clearBtn);
    expect(handleChange).toHaveBeenCalledWith('');
  });

  it('renders EmptyState with title and action button', () => {
    render(
      <EmptyState
        icon={Users}
        title="No records"
        description="Add a record to begin"
        action={<button type="button">Add New</button>}
      />
    );
    expect(screen.getByText('No records')).toBeInTheDocument();
    expect(screen.getByText('Add a record to begin')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add New' })).toBeInTheDocument();
  });

  it('renders Badge label', () => {
    render(<Badge variant="emerald">4 Credits</Badge>);
    expect(screen.getByText('4 Credits')).toBeInTheDocument();
  });

  it('toggles dark/light mode with ThemeToggle', async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>
    );

    const btn = screen.getByRole('button', { name: /switch to dark mode/i });
    await user.click(btn);
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    const lightBtn = screen.getByRole('button', { name: /switch to light mode/i });
    await user.click(lightBtn);
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('validates empty LoginPage submission', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <ThemeProvider>
          <AuthProvider>
            <LoginPage />
          </AuthProvider>
        </ThemeProvider>
      </MemoryRouter>
    );

    await user.click(screen.getByRole('button', { name: 'Sign In' }));
    expect(await screen.findByText('Email is required')).toBeInTheDocument();
    expect(await screen.findByText('Password is required')).toBeInTheDocument();
  });
});
