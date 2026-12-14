import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { authApi } from '../api/authApi';
import { ChangePasswordModal } from './ChangePasswordModal';

vi.mock('../api/authApi', () => ({
  authApi: { changePassword: vi.fn() },
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

test('a failed password change focuses its error and preserves the form for correction', async () => {
  vi.mocked(authApi.changePassword).mockRejectedValue(
    new Error('Current password is incorrect'),
  );
  render(<ChangePasswordModal isOpen onClose={vi.fn()} />);
  for (const [label, value] of [
    ['Current password', 'synthetic-current'],
    ['New password', 'synthetic-replacement'],
    ['Confirm new password', 'synthetic-replacement'],
  ]) {
    fireEvent.change(screen.getByLabelText(label, { exact: true }), {
      target: { value },
    });
  }
  fireEvent.click(screen.getByRole('button', { name: 'Update Password' }));
  const alert = await screen.findByRole('alert');
  expect(alert.textContent).toContain('Current password is incorrect');
  await waitFor(() => expect(document.activeElement).toBe(alert));
  expect(
    (screen.getByLabelText('New password', { exact: true }) as HTMLInputElement)
      .value,
  ).toBe('synthetic-replacement');
  expect(
    screen
      .getByRole('button', { name: 'Update Password' })
      .hasAttribute('disabled'),
  ).toBe(false);
});
