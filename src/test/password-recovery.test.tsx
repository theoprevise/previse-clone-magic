import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ResetPassword from '@/pages/ResetPassword';

const mocks = vi.hoisted(() => ({ updateUser: vi.fn(), session: null as object | null }));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ session: mocks.session, loading: false }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { auth: { updateUser: mocks.updateUser } } }));
vi.mock('@tanstack/react-router', () => ({ Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a> }));

describe('password recovery', () => {
  beforeEach(() => { mocks.session = null; mocks.updateUser.mockReset(); });
  it('does not allow password updates without an authenticated session', () => {
    render(<ResetPassword />);
    expect(screen.queryByLabelText('New Password')).toBeNull();
    expect(mocks.updateUser).not.toHaveBeenCalled();
  });
  it('rejects mismatched passwords without calling Auth', () => {
    mocks.session = {};
    render(<ResetPassword />);
    fireEvent.change(screen.getByLabelText('New Password'), { target: { value: 'sample-password-a' } });
    fireEvent.change(screen.getByLabelText('Confirm Password'), { target: { value: 'sample-password-b' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save Password' }));
    expect(mocks.updateUser).not.toHaveBeenCalled();
  });
  it('updates the authenticated account with the matching password', async () => {
    mocks.session = {};
    mocks.updateUser.mockResolvedValue({ error: null });
    render(<ResetPassword />);
    fireEvent.change(screen.getByLabelText('New Password'), { target: { value: 'sample-new-password' } });
    fireEvent.change(screen.getByLabelText('Confirm Password'), { target: { value: 'sample-new-password' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save Password' }));
    await waitFor(() => expect(mocks.updateUser).toHaveBeenCalledWith({ password: 'sample-new-password' }));
  });
});