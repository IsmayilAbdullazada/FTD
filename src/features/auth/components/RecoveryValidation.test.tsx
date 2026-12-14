import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { AuthScreens } from './AuthScreens';
import { authApi } from '../api/authApi';
vi.mock('@/shared/lib/logger', () => ({ reportError: vi.fn() }));
vi.mock('../api/authApi', () => ({
  authApi: {
    login: vi.fn(),
    forgotPassword: vi.fn(),
    resetPassword: vi.fn(),
    passwordResetContext: vi.fn(),
    getInvitation: vi.fn(),
    registerWithInvite: vi.fn(),
  },
}));
afterEach(() => {
  cleanup();
  vi.resetAllMocks();
  window.history.replaceState({}, '', '/');
});
test.each([false, true])(
  'reset inline validation keeps the policy control reachable (required intake: %s)',
  async (requiresProfile) => {
    window.history.replaceState({}, '', '/#resetToken=inline-recovery-fixture');
    vi.mocked(authApi.passwordResetContext).mockResolvedValue({
      requiresProfile,
    });
    vi.mocked(authApi.resetPassword).mockResolvedValue({
      success: true,
      message: 'Password updated',
    });
    render(<AuthScreens onLoginSuccess={vi.fn()} />);
    if (requiresProfile) {
      await screen.findByLabelText('Patient age (years)');
      for (const [label, value] of [
        ['Patient age (years)', '70'],
        ['Care partner age (years)', '64'],
        ['Relationship to the patient', 'Spouse'],
        ['County of residence', 'Synthetic County'],
        ['State of residence', 'Maryland'],
      ])
        fireEvent.change(screen.getByLabelText(label), { target: { value } });
      fireEvent.click(
        screen.getByRole('button', { name: 'Continue to password' }),
      );
    }
    const password = await screen.findByLabelText('New password', {
      exact: true,
    });
    expect(screen.getByRole('status').textContent).toContain(
      'Choose a new password',
    );
    const confirm = screen.getByLabelText('Confirm new password', {
      exact: true,
    });
    const submit = screen.getByRole('button', { name: 'Reset password' });
    fireEvent.click(submit);
    expect((await screen.findByRole('alert')).textContent).toContain(
      '8 to 128 characters',
    );
    for (const value of ['short', 'x'.repeat(129)]) {
      fireEvent.change(password, { target: { value } });
      fireEvent.change(confirm, { target: { value } });
      fireEvent.click(submit);
      expect(screen.getByRole('alert').textContent).toContain(
        '8 to 128 characters',
      );
      expect(authApi.resetPassword).not.toHaveBeenCalled();
    }
    fireEvent.change(password, {
      target: { value: 'Recovery-fixture-password!' },
    });
    fireEvent.change(confirm, {
      target: { value: 'Recovery-fixture-password!' },
    });
    fireEvent.click(submit);
    expect(screen.getByRole('alert').textContent).toContain(
      'Please read and agree',
    );
    fireEvent.click(
      screen.getByRole('button', { name: 'Read Community Guidelines' }),
    );
    expect(
      screen.getByRole('dialog', { name: 'Community Guidelines' }),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    const agreement = screen.getByRole('checkbox', {
      name: /I have read and agree/,
    }) as HTMLInputElement;
    expect(agreement.required).toBe(true);
    expect(agreement.checked).toBe(false);
    expect(authApi.resetPassword).not.toHaveBeenCalled();
    fireEvent.click(agreement);
    fireEvent.click(submit);
    await screen.findByRole('heading', { name: 'Sign in to your account' });
    await waitFor(() => expect(authApi.resetPassword).toHaveBeenCalledTimes(1));
    expect(authApi.resetPassword).toHaveBeenCalledWith(
      expect.objectContaining({
        token: 'inline-recovery-fixture',
        newPassword: 'Recovery-fixture-password!',
        guidelinesAccepted: true,
        ...(requiresProfile
          ? { carePartnerDetails: expect.objectContaining({ patientAge: 70 }) }
          : {}),
      }),
    );
  },
);
