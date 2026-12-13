import { useEffect, useEffectEvent } from 'react';
import { reportError } from '@/shared/lib/logger';

interface UseAutoRefreshOptions {
  onRefresh: () => void | Promise<void>;
  intervalMs?: number;
  enabled?: boolean;
}

export function useAutoRefresh({
  onRefresh,
  intervalMs = 30000,
  enabled = true,
}: UseAutoRefreshOptions) {
  const refresh = useEffectEvent(onRefresh);

  useEffect(() => {
    if (!enabled) return;

    let isRefreshing = false;
    let disposed = false;

    // Refresh only when the application is visible.
    const runRefresh = async () => {
      if (disposed || isRefreshing || document.visibilityState !== 'visible') {
        return;
      }

      isRefreshing = true;

      try {
        await refresh();
      } catch (error) {
        reportError('Automatic refresh failed:', error);
      } finally {
        isRefreshing = false;
      }
    };

    // Periodically fetch updated data.
    const intervalId = window.setInterval(() => {
      void runRefresh();
    }, intervalMs);

    // Refresh when the user returns to the application.
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void runRefresh();
      }
    };

    const handleFocus = () => {
      void runRefresh();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    window.addEventListener('focus', handleFocus);

    // Remove timers and listeners when the hook is disabled
    // or the component unmounts.
    return () => {
      disposed = true;
      window.clearInterval(intervalId);

      document.removeEventListener('visibilitychange', handleVisibilityChange);

      window.removeEventListener('focus', handleFocus);
    };
  }, [enabled, intervalMs]);
}
