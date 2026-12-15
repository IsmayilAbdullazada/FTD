import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { FontSizeSelector } from './FontSizeSelector';

afterEach(cleanup);

test('text-size controls support internal pointer input and explicit close with focus restoration', async () => {
  const change = vi.fn();
  render(<FontSizeSelector fontSize={100} onFontSizeChange={change} />);
  const trigger = screen.getByRole('button', { name: 'Adjust text size' });
  fireEvent.click(trigger);
  const slider = screen.getByRole('slider', { name: 'Text size' });
  fireEvent.mouseDown(slider);
  fireEvent.change(slider, { target: { value: '130' } });
  expect(change).toHaveBeenCalledWith(130);
  fireEvent.click(screen.getByRole('button', { name: 'Reset to default' }));
  expect(change).toHaveBeenCalledWith(100);
  fireEvent.click(screen.getByRole('button', { name: 'Close text size' }));
  await waitFor(() => expect(screen.queryByRole('slider')).toBeNull());
  expect(document.activeElement).toBe(trigger);
});

test('text-size controls close with Escape and outside pointer input', () => {
  render(
    <>
      <FontSizeSelector fontSize={100} onFontSizeChange={vi.fn()} />
      <button>Outside control</button>
    </>,
  );
  const trigger = screen.getByRole('button', { name: 'Adjust text size' });
  fireEvent.click(trigger);
  screen.getByRole('slider').focus();
  fireEvent.keyDown(document, { key: 'Escape' });
  expect(screen.queryByRole('slider')).toBeNull();
  expect(document.activeElement).toBe(trigger);
  fireEvent.click(trigger);
  const outside = screen.getByRole('button', { name: 'Outside control' });
  outside.focus();
  fireEvent.mouseDown(outside);
  expect(screen.queryByRole('slider')).toBeNull();
  expect(document.activeElement).toBe(outside);
});
