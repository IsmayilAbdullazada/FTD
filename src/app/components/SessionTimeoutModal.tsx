import { useDialogFocus } from '@/shared/hooks/useDialogFocus';
import React, { useState, useEffect, useEffectEvent, useRef } from 'react';
import { Clock, LogOut, CheckCircle2 } from 'lucide-react';

interface SessionTimeoutModalProps {
  isAuthenticated: boolean;
  onTimeout: () => void;
  // Inactivity timeout in milliseconds (default 15 minutes = 900,000 ms)
  timeoutMs?: number;
  // Warning duration before logout in seconds (default 60 seconds)
  warningSeconds?: number;
}

export const SessionTimeoutModal: React.FC<SessionTimeoutModalProps> = ({
  isAuthenticated,
  onTimeout,
  timeoutMs = 15 * 60 * 1000, // 15 minutes standard clinical inactivity timeout
  warningSeconds = 60, // 60 seconds warning countdown
}) => {
  const [showWarning, setShowWarning] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(warningSeconds);
  const showWarningRef = useRef(false);
  showWarningRef.current = showWarning;
  // use the latest timeout callback without restarting
  // the inactivity timer when application data refreshes.
  const handleTimeout = useEffectEvent(() => {
    onTimeout();
  });

  const lastActivityRef = useRef<number>(Date.now());
  const timerCheckIntervalRef = useRef<number | null>(null);
  const warningCountdownIntervalRef = useRef<number | null>(null);

  // Keep session alive when user explicitly clicks "Stay Signed In"
  const handleStaySignedIn = () => {
    lastActivityRef.current = Date.now();
    setShowWarning(false);
    setRemainingSeconds(warningSeconds);
  };

  // Sign out immediately
  const handleSignOutNow = () => {
    setShowWarning(false);
    onTimeout();
  };

  useEffect(() => {
    if (!isAuthenticated) {
      setShowWarning(false);
      if (timerCheckIntervalRef.current)
        if (timerCheckIntervalRef.current !== null)
          window.clearInterval(timerCheckIntervalRef.current);
      if (warningCountdownIntervalRef.current)
        if (warningCountdownIntervalRef.current !== null)
          window.clearInterval(warningCountdownIntervalRef.current);
      return;
    }

    lastActivityRef.current = Date.now();

    // Listen to user interactions (throttled)
    let lastEventTime = 0;
    const handleUserInteraction = () => {
      const now = Date.now();
      // Throttle event handling to at most once every 2 seconds
      if (now - lastEventTime > 2000) {
        lastEventTime = now;
        if (!showWarningRef.current) {
          lastActivityRef.current = now;
        }
      }
    };

    const events = ['mousedown', 'keydown', 'touchstart', 'scroll', 'click'];
    events.forEach((ev) =>
      window.addEventListener(ev, handleUserInteraction, { passive: true }),
    );

    // Check inactivity periodically (every 3 seconds)
    timerCheckIntervalRef.current = window.setInterval(() => {
      const inactiveMs = Date.now() - lastActivityRef.current;
      const warningThresholdMs = timeoutMs - warningSeconds * 1000;

      if (inactiveMs >= timeoutMs) {
        // Complete timeout
        if (timerCheckIntervalRef.current !== null)
          window.clearInterval(timerCheckIntervalRef.current);
        setShowWarning(false);
        handleTimeout();
      } else if (inactiveMs >= warningThresholdMs && !showWarningRef.current) {
        // Trigger countdown warning
        const secondsLeft = Math.max(
          1,
          Math.ceil((timeoutMs - inactiveMs) / 1000),
        );
        setRemainingSeconds(secondsLeft);
        setShowWarning(true);
      }
    }, 3000);

    return () => {
      events.forEach((ev) =>
        window.removeEventListener(ev, handleUserInteraction),
      );
      if (timerCheckIntervalRef.current !== null)
        window.clearInterval(timerCheckIntervalRef.current);
      if (warningCountdownIntervalRef.current !== null)
        window.clearInterval(warningCountdownIntervalRef.current);
    };
  }, [isAuthenticated, timeoutMs, warningSeconds]);

  // Handle countdown interval when warning modal is open.
  useEffect(() => {
    if (!showWarning || !isAuthenticated) return;

    warningCountdownIntervalRef.current = window.setInterval(() => {
      const inactiveMs = Date.now() - lastActivityRef.current;

      const secondsLeft = Math.max(
        0,
        Math.ceil((timeoutMs - inactiveMs) / 1000),
      );

      setRemainingSeconds(secondsLeft);
    }, 1000);

    return () => {
      if (warningCountdownIntervalRef.current !== null) {
        window.clearInterval(warningCountdownIntervalRef.current);
        warningCountdownIntervalRef.current = null;
      }
    };
  }, [showWarning, isAuthenticated, timeoutMs]);

  const dialogRef = useDialogFocus(showWarning && isAuthenticated);
  if (!showWarning || !isAuthenticated) return null;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="session-timeout-title"
      aria-describedby="session-timeout-description"
      className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-black/75 backdrop-blur-2xs flex items-center justify-center p-4 animate-in fade-in"
    >
      <div className="max-h-[calc(100dvh-2rem)] overflow-y-auto bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 max-w-sm w-full p-6 text-center space-y-4 animate-in zoom-in-95">
        {/* Animated Warning Icon */}
        <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/80 flex items-center justify-center mx-auto text-amber-600 dark:text-amber-400">
          <Clock className="w-6 h-6" />
        </div>

        <div>
          <h3
            id="session-timeout-title"
            className="text-base font-bold text-slate-900 dark:text-white"
          >
            Session Expiring Soon
          </h3>
          <p
            id="session-timeout-description"
            className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed"
          >
            For your security and privacy, your session will automatically time
            out due to inactivity. Unsubmitted changes will be cleared when you
            sign out.
          </p>
        </div>

        {/* Live Countdown Badge */}
        <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 rounded-xl p-3">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Time Remaining
          </div>
          <div className="text-3xl font-extrabold text-[#002D72] dark:text-blue-400 tabular-nums mt-0.5">
            {remainingSeconds}s
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-2 pt-1">
          <button
            type="button"
            onClick={handleStaySignedIn}
            className="min-h-11 w-full py-2.5 px-4 bg-[#002D72] hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Stay Signed In</span>
          </button>

          <button
            type="button"
            onClick={handleSignOutNow}
            className="min-h-11 w-full py-2 px-4 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl border border-slate-200 dark:border-slate-700/80 hover:bg-slate-50 dark:hover:bg-slate-800 transition flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out Now</span>
          </button>
        </div>
      </div>
    </div>
  );
};
