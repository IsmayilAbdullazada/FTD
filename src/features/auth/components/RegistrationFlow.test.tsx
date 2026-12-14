import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { AuthScreens } from './AuthScreens';
import { authApi } from '../api/authApi';
import { ApiError } from '@/shared/api/httpClient';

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
const token = 'I'.repeat(43);
const invitation = {
  email: 'invited@audit.example',
  firstName: 'Audit',
  lastName: 'Partner',
  condition: 'FTD' as const,
  primaryCohortSlug: 'general-community',
};
const user = {
  id: 'user-registration-fixture',
  email: invitation.email,
  firstName: 'Audit',
  lastName: 'Partner',
  role: 'CARE_PARTNER' as const,
  condition: 'FTD' as const,
  anonymousHandle: 'User-123',
  badgeLabel: 'Care Partner',
  avatarColor: '#002D72',
};
function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: Error) => void;
  const promise = new Promise<T>((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { promise, resolve, reject };
}
beforeEach(() => {
  vi.mocked(authApi.getInvitation).mockResolvedValue({
    valid: true,
    invitation,
  });
  vi.mocked(authApi.registerWithInvite).mockResolvedValue({
    success: true,
    user,
  });
});
afterEach(() => {
  cleanup();
  vi.resetAllMocks();
  window.history.replaceState({}, '', '/');
});
async function lookup(value = token) {
  fireEvent.change(screen.getByLabelText('Invite code or link'), {
    target: { value },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
  await screen.findByLabelText('Patient age (years)');
}
function finishDetails() {
  for (const [label, value] of [
    ['Patient age (years)', '70'],
    ['Care partner age (years)', '64'],
    ['Relationship to the patient', 'Spouse'],
    ['County of residence', 'Synthetic County'],
    ['State of residence', 'Maryland'],
  ])
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  fireEvent.click(screen.getByRole('button', { name: 'Continue to password' }));
}
function enterPassword() {
  fireEvent.change(screen.getByLabelText('Password', { exact: true }), {
    target: { value: 'Registration-fixture-password!' },
  });
  fireEvent.click(
    screen.getByRole('checkbox', { name: /I have read and agree/ }),
  );
}

test('the invite input participates in a submit form so native Enter can start lookup', async () => {
  render(<AuthScreens initialMode="register" onLoginSuccess={vi.fn()} />);
  const input = screen.getByLabelText('Invite code or link');
  fireEvent.change(input, {
    target: { value: `https://care.example/register?token=${token}` },
  });
  const form = input.closest('form');
  expect(form).not.toBeNull();
  fireEvent.submit(form!);
  await screen.findByLabelText('Patient age (years)');
  expect(authApi.getInvitation).toHaveBeenCalledWith(token);
});

test('back to sign-in discards the old invitation and allows a fresh code on re-entry', async () => {
  render(<AuthScreens initialMode="register" onLoginSuccess={vi.fn()} />);
  await lookup();
  finishDetails();
  enterPassword();
  fireEvent.click(screen.getByRole('button', { name: 'Back to sign in' }));
  fireEvent.click(screen.getByRole('button', { name: /Join here/ }));
  expect(
    (screen.getByLabelText('Invite code or link') as HTMLInputElement).value,
  ).toBe('');
  expect(screen.queryByLabelText('Patient age (years)')).toBeNull();
});

test('editing a code cancels the pending lookup UI and an older success cannot replace the newer invitation', async () => {
  const old = deferred<Awaited<ReturnType<typeof authApi.getInvitation>>>();
  vi.mocked(authApi.getInvitation)
    .mockImplementationOnce(() => old.promise)
    .mockResolvedValueOnce({
      valid: true,
      invitation: { ...invitation, firstName: 'New' },
    });
  const onLoginSuccess = vi.fn();
  render(
    <AuthScreens initialMode="register" onLoginSuccess={onLoginSuccess} />,
  );
  const input = screen.getByLabelText('Invite code or link');
  fireEvent.change(input, { target: { value: 'A'.repeat(43) } });
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
  await waitFor(() => expect(authApi.getInvitation).toHaveBeenCalledTimes(1));
  fireEvent.change(input, { target: { value: 'B'.repeat(43) } });
  expect(
    (
      screen.getByRole('button', {
        name: 'Continue',
      }) as HTMLButtonElement
    ).disabled,
  ).toBe(false);
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
  await screen.findByLabelText('Patient age (years)');
  await act(async () => old.resolve({ valid: true, invitation }));
  finishDetails();
  enterPassword();
  fireEvent.click(screen.getByRole('button', { name: 'Join Community' }));
  await waitFor(() => expect(onLoginSuccess).toHaveBeenCalledTimes(1));
  expect(authApi.registerWithInvite).toHaveBeenCalledWith(
    expect.objectContaining({ token: 'B'.repeat(43), firstName: 'New' }),
  );
});

test('a lookup completing after leaving and re-entering registration cannot repopulate the abandoned invitation', async () => {
  const old = deferred<Awaited<ReturnType<typeof authApi.getInvitation>>>();
  vi.mocked(authApi.getInvitation).mockImplementationOnce(() => old.promise);
  render(<AuthScreens initialMode="register" onLoginSuccess={vi.fn()} />);
  fireEvent.change(screen.getByLabelText('Invite code or link'), {
    target: { value: token },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
  await waitFor(() => expect(authApi.getInvitation).toHaveBeenCalledTimes(1));
  fireEvent.click(screen.getByRole('button', { name: 'Back to sign in' }));
  fireEvent.click(screen.getByRole('button', { name: /Join here/ }));
  await act(async () => old.resolve({ valid: true, invitation }));
  expect(screen.getByLabelText('Invite code or link')).toBeTruthy();
  expect(screen.queryByLabelText('Patient age (years)')).toBeNull();
});

test('a verified invitation identifies the account email and can be replaced without keeping intake or agreement', async () => {
  render(<AuthScreens initialMode="register" onLoginSuccess={vi.fn()} />);
  await lookup();
  expect(screen.getByText(invitation.email)).toBeTruthy();
  finishDetails();
  enterPassword();
  fireEvent.click(
    screen.getByRole('button', { name: 'Use a different invitation' }),
  );
  expect(
    (screen.getByLabelText('Invite code or link') as HTMLInputElement).value,
  ).toBe('');
  await lookup('B'.repeat(43));
  expect(
    (screen.getByLabelText('Patient age (years)') as HTMLInputElement).value,
  ).toBe('');
  finishDetails();
  expect(
    (screen.getByLabelText('Password', { exact: true }) as HTMLInputElement)
      .value,
  ).toBe('');
  expect(
    (
      screen.getByRole('checkbox', {
        name: /I have read and agree/,
      }) as HTMLInputElement
    ).checked,
  ).toBe(false);
});

test('registration completion after unmount cannot call the parent login callback', async () => {
  const pending =
    deferred<Awaited<ReturnType<typeof authApi.registerWithInvite>>>();
  vi.mocked(authApi.registerWithInvite).mockImplementationOnce(
    () => pending.promise,
  );
  const onLoginSuccess = vi.fn();
  const view = render(
    <AuthScreens initialMode="register" onLoginSuccess={onLoginSuccess} />,
  );
  await lookup();
  finishDetails();
  enterPassword();
  fireEvent.click(screen.getByRole('button', { name: 'Join Community' }));
  await waitFor(() =>
    expect(authApi.registerWithInvite).toHaveBeenCalledTimes(1),
  );
  view.unmount();
  await act(async () => pending.resolve({ success: true, user }));
  expect(onLoginSuccess).not.toHaveBeenCalled();
});

test('pending account creation holds the current form and prevents editing or cancellation until its result', async () => {
  const pending =
    deferred<Awaited<ReturnType<typeof authApi.registerWithInvite>>>();
  vi.mocked(authApi.registerWithInvite).mockImplementationOnce(
    () => pending.promise,
  );
  const onLoginSuccess = vi.fn(),
    onCancel = vi.fn();
  render(
    <AuthScreens
      initialMode="register"
      onLoginSuccess={onLoginSuccess}
      onCancel={onCancel}
    />,
  );
  await lookup();
  finishDetails();
  enterPassword();
  fireEvent.click(screen.getByRole('button', { name: 'Join Community' }));
  await waitFor(() =>
    expect(authApi.registerWithInvite).toHaveBeenCalledTimes(1),
  );
  fireEvent.click(screen.getByRole('button', { name: 'Back to sign in' }));
  expect(
    screen.queryByRole('heading', { name: 'Sign in to your account' }),
  ).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Edit details' }));
  expect(screen.getByLabelText('Password', { exact: true })).toBeTruthy();
  fireEvent.click(
    screen.getByRole('button', { name: 'Use a different invitation' }),
  );
  expect(screen.queryByLabelText('Invite code or link')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: /Return to platform/ }));
  expect(onCancel).not.toHaveBeenCalled();
  await act(async () => pending.resolve({ success: true, user }));
  expect(onLoginSuccess).toHaveBeenCalledTimes(1);
});

test('an existing-account conflict explains the sign-in path and preserves the submitted draft', async () => {
  vi.mocked(authApi.registerWithInvite).mockRejectedValueOnce(
    new ApiError('A record with that identifier already exists', 409),
  );
  render(<AuthScreens initialMode="register" onLoginSuccess={vi.fn()} />);
  await lookup();
  finishDetails();
  enterPassword();
  fireEvent.click(screen.getByRole('button', { name: 'Join Community' }));
  await waitFor(() =>
    expect(screen.getByRole('alert').textContent).toContain('Try signing in'),
  );
  expect(
    (screen.getByLabelText('Password', { exact: true }) as HTMLInputElement)
      .value,
  ).toBe('Registration-fixture-password!');
  fireEvent.click(screen.getByRole('button', { name: 'Back to sign in' }));
  expect(
    (screen.getByLabelText('Email or Patient ID') as HTMLInputElement).value,
  ).toBe(invitation.email);
});

test('account setup gives inline password/agreement feedback and keeps the policy dialog reachable', async () => {
  const onLoginSuccess = vi.fn();
  render(
    <AuthScreens initialMode="register" onLoginSuccess={onLoginSuccess} />,
  );
  await lookup();
  finishDetails();
  fireEvent.click(screen.getByRole('button', { name: 'Join Community' }));
  expect((await screen.findByRole('alert')).textContent).toContain(
    '8 to 128 characters',
  );
  for (const password of ['short', 'x'.repeat(129)]) {
    fireEvent.change(screen.getByLabelText('Password', { exact: true }), {
      target: { value: password },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Join Community' }));
    expect(screen.getByRole('alert').textContent).toContain(
      '8 to 128 characters',
    );
    expect(authApi.registerWithInvite).not.toHaveBeenCalled();
  }
  fireEvent.change(screen.getByLabelText('Password', { exact: true }), {
    target: { value: 'Registration-fixture-password!' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Join Community' }));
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
  expect(
    (
      screen.getByRole('checkbox', {
        name: /I have read and agree/,
      }) as HTMLInputElement
    ).checked,
  ).toBe(false);
  expect(authApi.registerWithInvite).not.toHaveBeenCalled();
  fireEvent.click(
    screen.getByRole('checkbox', { name: /I have read and agree/ }),
  );
  fireEvent.click(screen.getByRole('button', { name: 'Join Community' }));
  await waitFor(() => expect(onLoginSuccess).toHaveBeenCalledTimes(1));
});
