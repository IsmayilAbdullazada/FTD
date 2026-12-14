import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { AdminDataPanel } from './AdminDataPanel';
import { adminApi } from '../api/adminApi';
import type { AdminTable } from '../types';
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
test('private text remains disabled until an explicitly reasoned reveal succeeds', async () => {
  const table: AdminTable = {
    name: 'private_messages',
    readOnly: false,
    primaryKey: ['id'],
    foreignKeys: [],
    columns: [
      {
        name: 'id',
        type: 'text',
        nullable: false,
        defaultValue: null,
        readOnly: true,
        sensitive: false,
      },
      {
        name: 'content',
        type: 'text',
        nullable: false,
        defaultValue: null,
        readOnly: false,
        sensitive: true,
      },
    ],
  };
  vi.spyOn(adminApi, 'rows').mockResolvedValue({
    items: [
      {
        id: 'private-1',
        content: '[Hidden — reveal to inspect]',
        _key: { id: 'private-1' },
      },
    ],
    total: 1,
    page: 1,
    pageSize: 50,
  });
  const reveal = vi.spyOn(adminApi, 'reveal').mockResolvedValue({
    id: 'private-1',
    content: 'Revealed fixture message',
  });
  render(<AdminDataPanel tables={[table]} />);
  fireEvent.click(await screen.findByRole('button', { name: 'View / edit' }));
  expect(
    (screen.getByLabelText('content *') as HTMLTextAreaElement).disabled,
  ).toBe(true);
  fireEvent.click(
    screen.getByRole('button', { name: 'Reveal protected text (audited)' }),
  );
  expect(reveal).not.toHaveBeenCalled();
  fireEvent.change(screen.getByLabelText('Reason (at least 10 characters)'), {
    target: { value: 'Investigate an authorized test report' },
  });
  fireEvent.click(
    screen.getByRole('button', { name: 'Reveal protected text (audited)' }),
  );
  await waitFor(() =>
    expect(
      (screen.getByLabelText('content *') as HTMLTextAreaElement).disabled,
    ).toBe(false),
  );
  expect(
    (screen.getByLabelText('content *') as HTMLTextAreaElement).value,
  ).toBe('Revealed fixture message');
});

test('changed filters hide stale rows and selection while loading, then offer retry and an explicit empty result', async () => {
  const table: AdminTable = {
    name: 'users',
    readOnly: false,
    primaryKey: ['id'],
    foreignKeys: [],
    columns: [
      {
        name: 'id',
        type: 'text',
        nullable: false,
        defaultValue: null,
        readOnly: true,
        sensitive: false,
      },
    ],
  };
  let rejectPending!: (error: Error) => void;
  const rows = vi
    .spyOn(adminApi, 'rows')
    .mockResolvedValueOnce({
      items: [{ id: 'old-row', _key: { id: 'old-row' } }],
      total: 1,
      page: 1,
      pageSize: 50,
    })
    .mockImplementationOnce(
      () =>
        new Promise((_resolve, reject) => {
          rejectPending = reject;
        }),
    )
    .mockResolvedValueOnce({ items: [], total: 0, page: 1, pageSize: 50 });
  render(<AdminDataPanel tables={[table]} />);
  await screen.findByRole('button', { name: 'View / edit' });
  fireEvent.click(screen.getByRole('checkbox', { name: 'Select row 1' }));
  expect(screen.getByRole('button', { name: 'Edit selected' })).toBeTruthy();
  fireEvent.change(screen.getByLabelText('Search'), {
    target: { value: 'missing' },
  });
  await waitFor(() => expect(rows).toHaveBeenCalledTimes(2));
  expect(screen.queryByRole('button', { name: 'View / edit' })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Edit selected' })).toBeNull();
  expect(
    screen
      .getByRole('button', { name: 'Export masked CSV page' })
      .hasAttribute('disabled'),
  ).toBe(true);
  rejectPending(new Error('Unable to load rows'));
  await screen.findByText('Unable to load rows');
  fireEvent.click(screen.getByRole('button', { name: 'Retry loading rows' }));
  await screen.findByText('No rows match these filters.');
  expect(rows).toHaveBeenCalledTimes(3);
});
