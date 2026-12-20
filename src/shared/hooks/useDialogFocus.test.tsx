import { useState } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import { useDialogFocus } from './useDialogFocus';
afterEach(cleanup);
function Dialog({
  children,
  onClose,
}: {
  children: React.ReactNode;
  onClose: () => void;
}) {
  const ref = useDialogFocus(true, onClose);
  return (
    <div role="dialog" aria-modal="true" ref={ref}>
      {children}
    </div>
  );
}
function Nested() {
  const [outer, setOuter] = useState(false),
    [inner, setInner] = useState(false);
  return (
    <>
      <button onClick={() => setOuter(true)}>Open editor</button>
      {outer && (
        <Dialog onClose={() => setOuter(false)}>
          <button onClick={() => setInner(true)}>Review edit</button>
          {inner && (
            <Dialog onClose={() => setInner(false)}>
              <button
                onClick={() => {
                  setInner(false);
                  setOuter(false);
                }}
              >
                Confirm both
              </button>
            </Dialog>
          )}
        </Dialog>
      )}
    </>
  );
}
test('closing a confirmation and its editor together restores the original trigger', () => {
  render(<Nested />);
  const trigger = screen.getByRole('button', { name: 'Open editor' });
  trigger.focus();
  fireEvent.click(trigger);
  fireEvent.click(screen.getByRole('button', { name: 'Review edit' }));
  fireEvent.click(screen.getByRole('button', { name: 'Confirm both' }));
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(document.activeElement).toBe(trigger);
});

test('only the active dialog backdrop stays interactive and is restored after nesting', () => {
  function BackdropDialog({
    id,
    children,
  }: {
    id: string;
    children: React.ReactNode;
  }) {
    const ref = useDialogFocus(true);
    return (
      <>
        <div data-testid={id + '-backdrop'} data-dialog-backdrop={id} />
        <div id={id} role="dialog" ref={ref}>
          {children}
        </div>
      </>
    );
  }
  function Fixture() {
    const [inner, setInner] = useState(false);
    return (
      <BackdropDialog id="outer">
        <button onClick={() => setInner(true)}>Open nested</button>
        {inner && (
          <BackdropDialog id="inner">
            <button onClick={() => setInner(false)}>Close nested</button>
          </BackdropDialog>
        )}
      </BackdropDialog>
    );
  }
  render(<Fixture />);
  const backdrop = screen.getByTestId('outer-backdrop');
  expect(backdrop.inert).not.toBe(true);
  fireEvent.click(screen.getByRole('button', { name: 'Open nested' }));
  expect(backdrop.inert).toBe(true);
  expect(screen.getByTestId('inner-backdrop').inert).not.toBe(true);
  fireEvent.click(screen.getByRole('button', { name: 'Close nested' }));
  expect(backdrop.inert).not.toBe(true);
});
