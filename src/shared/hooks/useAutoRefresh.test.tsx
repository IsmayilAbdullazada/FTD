import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useAutoRefresh } from './useAutoRefresh';

describe('useAutoRefresh', () => {
  beforeEach(() => {
    vi.useFakeTimers();

    vi.spyOn(document, 'visibilityState', 'get')
      .mockReturnValue('visible');
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('refreshes after the specified interval', async () => {
    const onRefresh = vi.fn();

    const { unmount } = renderHook(() =>
      useAutoRefresh({
        onRefresh,
        intervalMs: 10000,
      }),
    );

    expect(onRefresh).not.toHaveBeenCalled();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(10000);
    });

    expect(onRefresh).toHaveBeenCalledTimes(1);

    unmount();
  });

  it('does not refresh when disabled', async () => {
    const onRefresh = vi.fn();

    const { unmount } = renderHook(() =>
      useAutoRefresh({
        onRefresh,
        intervalMs: 10000,
        enabled: false,
      }),
    );

    await act(async () => {
      await vi.advanceTimersByTimeAsync(30000);
    });

    expect(onRefresh).not.toHaveBeenCalled();

    unmount();
  });

  it('stops refreshing after unmounting', async () => {
    const onRefresh = vi.fn();

    const { unmount } = renderHook(() =>
      useAutoRefresh({
        onRefresh,
        intervalMs: 10000,
      }),
    );

    unmount();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(30000);
    });

    expect(onRefresh).not.toHaveBeenCalled();
  });
});