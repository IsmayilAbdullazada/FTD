import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { CalendarPage } from './CalendarPage';
import { UpdatesPage } from './UpdatesPage';
import { contentApi } from '../api/contentApi';
import type { CurrentUser } from '@/types';
vi.mock('../api/contentApi', () => ({
  contentApi: { getEvents: vi.fn(), getUpdates: vi.fn() },
}));
vi.mock('@/shared/lib/logger', () => ({ reportError: vi.fn() }));
const currentUser: CurrentUser = {
  id: 'care-test',
  email: 'care@example.test',
  role: 'CARE_PARTNER',
  firstName: 'Test',
  lastName: 'Partner',
  anonymousHandle: 'User-123',
  avatarColor: '#002D72',
  badgeLabel: 'Care Partner',
  condition: 'FTD',
};
afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});
test('failed event loading keeps recovery available and does not claim the calendar is empty', async () => {
  vi.mocked(contentApi.getEvents)
    .mockRejectedValueOnce(new Error('Offline'))
    .mockResolvedValueOnce([]);
  render(<CalendarPage currentUser={currentUser} />);
  expect(await screen.findByRole('alert')).toBeTruthy();
  expect(screen.queryByText('No events this month.')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByText('No events this month.')).toBeTruthy();
  expect(contentApi.getEvents).toHaveBeenCalledTimes(2);
});
test('failed update loading recovers in place to a populated, keyboard accessible update', async () => {
  vi.mocked(contentApi.getUpdates)
    .mockRejectedValueOnce(new Error('Offline'))
    .mockResolvedValueOnce([
      {
        id: 'update-test',
        title: 'Community support',
        summary: 'A synthetic announcement.',
        body: 'More information.',
        category: 'ANNOUNCEMENT',
        section: 'RESOURCES',
        condition: 'FTD',
        createdAt: new Date().toISOString(),
        authorId: 'staff-test',
      },
    ]);
  render(<UpdatesPage currentUser={currentUser} />);
  expect(await screen.findByRole('alert')).toBeTruthy();
  expect(screen.queryByText('No updates found.')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
  fireEvent.click(
    await screen.findByRole('button', { name: 'Community support' }),
  );
  expect(
    screen.getByRole('dialog', { name: 'Community support' }),
  ).toBeTruthy();
});
