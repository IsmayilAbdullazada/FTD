import {
    act,
    cleanup,
    fireEvent,
    render,
    screen,
  } from '@testing-library/react';
  import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
  } from 'vitest';
  
  import { SessionTimeoutModal } from './SessionTimeoutModal';
  
  describe('SessionTimeoutModal', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });
  
    afterEach(() => {
      cleanup();
      vi.clearAllTimers();
      vi.useRealTimers();
    });
  
    it('shows a warning before the session expires', () => {
      render(
        <SessionTimeoutModal
          isAuthenticated={true}
          onTimeout={vi.fn()}
          timeoutMs={30000}
          warningSeconds={9}
        />,
      );
  
      expect(screen.queryByRole('dialog')).toBeNull();
  
      act(() => {
        vi.advanceTimersByTime(21000);
      });
  
      expect(screen.getByRole('dialog')).toBeTruthy();
    });
  
    it('signs the user out after inactivity', () => {
      const onTimeout = vi.fn();
  
      render(
        <SessionTimeoutModal
          isAuthenticated={true}
          onTimeout={onTimeout}
          timeoutMs={30000}
          warningSeconds={9}
        />,
      );
  
      act(() => {
        vi.advanceTimersByTime(30000);
      });
  
      expect(onTimeout).toHaveBeenCalledTimes(1);
    });
  
    it('resets inactivity when the user stays signed in', () => {
      const onTimeout = vi.fn();
  
      render(
        <SessionTimeoutModal
          isAuthenticated={true}
          onTimeout={onTimeout}
          timeoutMs={30000}
          warningSeconds={9}
        />,
      );
  
      act(() => {
        vi.advanceTimersByTime(21000);
      });
  
      fireEvent.click(
        screen.getByRole('button', {
          name: 'Stay Signed In',
        }),
      );
  
      expect(screen.queryByRole('dialog')).toBeNull();
  
      act(() => {
        vi.advanceTimersByTime(9000);
      });
  
      expect(onTimeout).not.toHaveBeenCalled();
    });
  
    it('does not reset inactivity when the timeout callback changes', () => {
      const originalCallback = vi.fn();
      const updatedCallback = vi.fn();
  
      const { rerender } = render(
        <SessionTimeoutModal
          isAuthenticated={true}
          onTimeout={originalCallback}
          timeoutMs={30000}
          warningSeconds={9}
        />,
      );
  
      act(() => {
        vi.advanceTimersByTime(15000);
      });
  
      rerender(
        <SessionTimeoutModal
          isAuthenticated={true}
          onTimeout={updatedCallback}
          timeoutMs={30000}
          warningSeconds={9}
        />,
      );
  
      act(() => {
        vi.advanceTimersByTime(15000);
      });
  
      expect(originalCallback).not.toHaveBeenCalled();
      expect(updatedCallback).toHaveBeenCalledTimes(1);
    });
  
    it('stops the inactivity timer after logout', () => {
      const onTimeout = vi.fn();
  
      const { rerender } = render(
        <SessionTimeoutModal
          isAuthenticated={true}
          onTimeout={onTimeout}
          timeoutMs={30000}
          warningSeconds={9}
        />,
      );
  
      act(() => {
        vi.advanceTimersByTime(15000);
      });
  
      rerender(
        <SessionTimeoutModal
          isAuthenticated={false}
          onTimeout={onTimeout}
          timeoutMs={30000}
          warningSeconds={9}
        />,
      );
  
      act(() => {
        vi.advanceTimersByTime(60000);
      });
  
      expect(onTimeout).not.toHaveBeenCalled();
      expect(screen.queryByRole('dialog')).toBeNull();
    });
  });