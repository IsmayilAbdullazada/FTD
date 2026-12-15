import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { Header } from './Header';
import { ThemeProvider } from '../providers/ThemeProvider';
afterEach(cleanup);
test('account appearance controls expose the selected theme', () => {
  localStorage.setItem('hpc_theme', 'light');
  render(
    <ThemeProvider>
      <Header
        currentUser={{
          id: 'theme-header-test',
          email: 'test@example.test',
          role: 'CARE_PARTNER',
          firstName: 'Test',
          lastName: 'Partner',
          anonymousHandle: 'User-123',
          badgeLabel: 'Care Partner',
          avatarColor: '#002D72',
          condition: 'FTD',
        }}
        allPersonas={[]}
        onSwitchPersona={vi.fn()}
        activeTab="feed"
        setActiveTab={vi.fn()}
        pendingTriageCount={0}
        notifications={[]}
        onOpenNotifications={vi.fn()}
        fontSize={100}
        onFontSizeChange={() => {}}
      />
    </ThemeProvider>,
  );
  fireEvent.click(screen.getByRole('button', { name: 'Account menu' }));
  const light = screen.getByRole('button', { name: 'Light' });
  const dark = screen.getByRole('button', { name: 'Dark' });
  expect(light.getAttribute('aria-pressed')).toBe('true');
  expect(dark.getAttribute('aria-pressed')).toBe('false');
  fireEvent.click(dark);
  expect(light.getAttribute('aria-pressed')).toBe('false');
  expect(dark.getAttribute('aria-pressed')).toBe('true');
  fireEvent.pointerDown(dark);
  expect(
    screen.queryByRole('dialog', { name: 'Account and appearance' }),
  ).not.toBeNull();
  const dialog = screen.getByRole('dialog', { name: 'Account and appearance' });
  const backdrop = [
    ...document.querySelectorAll<HTMLElement>('[data-dialog-backdrop]'),
  ].find((node) => node.parentElement === document.body)!;
  expect(backdrop.dataset.dialogBackdrop).toBe(dialog.id);
  expect(backdrop.inert).not.toBe(true);
  fireEvent.pointerDown(backdrop);
  expect(
    screen.queryByRole('dialog', { name: 'Account and appearance' }),
  ).toBeNull();
});

test('My Posts keeps its action without secondary tracking copy', () => {
  const open = vi.fn();
  render(
    <ThemeProvider>
      <Header
        currentUser={{
          id: 'header-test',
          email: 'test@example.test',
          role: 'CARE_PARTNER',
          firstName: 'Test',
          lastName: 'Partner',
          anonymousHandle: 'User-123',
          badgeLabel: 'Care Partner',
          avatarColor: '#002D72',
          condition: 'FTD',
        }}
        allPersonas={[]}
        onSwitchPersona={vi.fn()}
        activeTab="feed"
        setActiveTab={vi.fn()}
        pendingTriageCount={0}
        notifications={[]}
        onOpenNotifications={vi.fn()}
        onOpenMyPosts={open}
        fontSize={100}
        onFontSizeChange={() => {}}
      />
    </ThemeProvider>,
  );
  fireEvent.click(screen.getByRole('button', { name: 'Account menu' }));
  expect(screen.queryByText('Track your posts →')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'My Posts' }));
  expect(open).toHaveBeenCalledOnce();
});
