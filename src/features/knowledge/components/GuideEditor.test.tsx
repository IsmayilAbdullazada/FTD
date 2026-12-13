import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { GuideEditor } from './GuideEditor';
import { guideApi } from '../api/guideApi';
import type { CurrentUser } from '@/types';
vi.mock('../api/guideApi', () => ({
  guideApi: { extractPdfText: vi.fn(), uploadChatbotGuide: vi.fn() },
}));
vi.mock('@/shared/lib/logger', () => ({ reportError: vi.fn() }));
const currentUser: CurrentUser = {
  id: 'staff-test',
  email: 'staff@example.test',
  role: 'CLINICIAN_MODERATOR',
  firstName: 'Test',
  lastName: 'Moderator',
  anonymousHandle: 'Staff',
  avatarColor: '#002D72',
  badgeLabel: 'Moderator',
};
afterEach(() => {
  vi.useRealTimers();
  cleanup();
  vi.resetAllMocks();
});
test('PDF failure stays in the dialog beyond transient notices and clears when a replacement succeeds', async () => {
  vi.mocked(guideApi.extractPdfText)
    .mockRejectedValueOnce(new Error('This PDF cannot be read.'))
    .mockResolvedValueOnce({
      fileName: 'valid.pdf',
      title: 'Readable document',
      pdfUrl: '/uploads/guides/valid.pdf',
      text: 'A readable synthetic document.',
      pageCount: 1,
      wordCount: 4,
      pages: [
        {
          pageNumber: 1,
          text: 'A readable synthetic document.',
          wordCount: 4,
          chunkCount: 1,
        },
      ],
    });
  render(
    <GuideEditor
      currentUser={currentUser}
      onClose={vi.fn()}
      onSaved={vi.fn()}
    />,
  );
  const dialog = await screen.findByRole('dialog');
  const file = within(dialog).getByLabelText('PDF or text document');
  fireEvent.change(file, {
    target: {
      files: [new File(['broken'], 'invalid.pdf', { type: 'application/pdf' })],
    },
  });
  expect((await within(dialog).findByRole('alert')).textContent).toContain(
    'This PDF cannot be read.',
  );
  vi.useFakeTimers();
  await act(async () => vi.advanceTimersByTime(10000));
  expect(within(dialog).getByRole('alert')).toBeTruthy();
  vi.useRealTimers();
  expect(
    (
      within(dialog).getByRole('button', {
        name: 'Approve',
      }) as HTMLButtonElement
    ).disabled,
  ).toBe(true);
  fireEvent.change(file, {
    target: {
      files: [new File(['%PDF'], 'valid.pdf', { type: 'application/pdf' })],
    },
  });
  expect(await within(dialog).findByText('PDF ready')).toBeTruthy();
  expect(within(dialog).queryByRole('alert')).toBeNull();
});
test('save failure preserves the draft and provides an inline retry message', async () => {
  vi.mocked(guideApi.uploadChatbotGuide).mockRejectedValueOnce(
    new Error('Offline'),
  );
  const onSaved = vi.fn();
  render(
    <GuideEditor
      currentUser={currentUser}
      textMode
      onClose={vi.fn()}
      onSaved={onSaved}
    />,
  );
  const dialog = await screen.findByRole('dialog');
  fireEvent.change(within(dialog).getByLabelText('Guide text'), {
    target: { value: 'A synthetic guide with helpful daily routines.' },
  });
  fireEvent.change(within(dialog).getByLabelText('Title'), {
    target: { value: 'Synthetic guide' },
  });
  fireEvent.change(within(dialog).getByLabelText('Short description'), {
    target: {
      value: 'A synthetic guide for verifying recovery from a service failure.',
    },
  });
  fireEvent.click(within(dialog).getByRole('button', { name: 'FTD' }));
  fireEvent.click(
    within(dialog).getByRole('button', { name: 'Save as Draft' }),
  );
  expect((await within(dialog).findByRole('alert')).textContent).toContain(
    'Could not save guide document. Please try again.',
  );
  expect(
    (within(dialog).getByLabelText('Guide text') as HTMLTextAreaElement).value,
  ).toContain('helpful daily routines');
  expect(
    (
      within(dialog).getByRole('button', {
        name: 'Save as Draft',
      }) as HTMLButtonElement
    ).disabled,
  ).toBe(false);
  expect(onSaved).not.toHaveBeenCalled();
});
