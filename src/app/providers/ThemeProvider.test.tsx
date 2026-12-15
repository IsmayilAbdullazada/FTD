import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { ThemeProvider, useTheme } from './ThemeProvider';

function ThemeControl() {
  const { theme, toggleTheme } = useTheme();
  return <button onClick={toggleTheme}>Current theme: {theme}</button>;
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
  document.documentElement.classList.remove('dark');
});

test.each(['getItem', 'setItem'] as const)(
  'theme controls remain usable when preference %s is blocked',
  (method) => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: true })),
    );
    if (method === 'getItem') {
      const original = Storage.prototype.getItem;
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation(function (
        this: Storage,
        key,
      ) {
        if (key === 'hpc_theme')
          throw new DOMException(
            'Preference storage unavailable',
            'SecurityError',
          );
        return original.call(this, key);
      });
    } else {
      const original = Storage.prototype.setItem;
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
        this: Storage,
        key,
        value,
      ) {
        if (key === 'hpc_theme')
          throw new DOMException(
            'Preference storage unavailable',
            'SecurityError',
          );
        original.call(this, key, value);
      });
    }
    render(
      <ThemeProvider>
        <ThemeControl />
      </ThemeProvider>,
    );
    fireEvent.click(
      screen.getByRole('button', { name: 'Current theme: dark' }),
    );
    expect(
      screen.getByRole('button', { name: 'Current theme: light' }),
    ).toBeTruthy();
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  },
);
