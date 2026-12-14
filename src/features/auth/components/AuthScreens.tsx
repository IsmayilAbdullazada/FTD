import { CLINIC_NAME } from '@/shared/lib/siteContent';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/app/providers/ThemeProvider';
import { AuthStateContext } from '../hooks/AuthStateContext';
import React from 'react';
import { LoginPanel } from './LoginPanel';
import { RecoveryPanel } from './RecoveryPanel';
import { RegistrationPanel } from './RegistrationPanel';

import { useAuthScreens, type AuthScreensProps } from '../hooks/useAuthScreens';
export const AuthScreens: React.FC<AuthScreensProps> = ({
  onLoginSuccess,
  initialMode = 'login',
  initialToken,
  onCancel,
  sessionNotice,
}) => {
  const { theme, toggleTheme } = useTheme();
  const model = useAuthScreens({
    onLoginSuccess,
    initialMode,
    initialToken,
    onCancel,
    sessionNotice,
  });

  return (
    <AuthStateContext.Provider value={{ ...model, sessionNotice }}>
      <main className="min-h-screen bg-slate-50 dark:bg-slate-950 page-shell flex flex-col pt-4 pb-6 sm:pt-5 sm:pb-8 transition-colors selection:bg-[#002D72]/20">
        <div className="w-full flex justify-end mb-2 sm:mb-3">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
            aria-pressed={theme === 'dark'}
            title={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
            className="w-11 h-11 inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 shadow-2xs transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#002D72] dark:focus-visible:ring-blue-400"
          >
            {theme === 'dark' ? (
              <Sun className="w-5 h-5 text-amber-400 shrink-0" />
            ) : (
              <Moon className="w-5 h-5 text-[#002D72] shrink-0" />
            )}
          </button>
        </div>

        <div className="flex flex-1 flex-col justify-center md:grid md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:items-center md:gap-8 xl:gap-16">
          <div className="min-w-0 rounded-2xl md:flex md:self-stretch md:items-center md:justify-center md:bg-slate-100 md:px-6 md:py-10 dark:md:bg-slate-900">
            {/* Johns Hopkins Medicine Official Branding */}
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 sm:w-18 sm:h-18 bg-white dark:bg-slate-900 rounded-2xl p-2.5 shadow-md border border-slate-200 dark:border-slate-800 flex items-center justify-center mb-3 group transition-transform hover:scale-105">
                <img
                  src="/website_logo.png"
                  alt="Johns Hopkins Medicine"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="text-xs uppercase tracking-widest font-bold text-[#002D72] dark:text-blue-400">
                JOHNS HOPKINS MEDICINE
              </div>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 dark:text-white mt-1">
                Care Partner Connect
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                {CLINIC_NAME}
              </p>
            </div>
          </div>

          <div className="mt-6 min-w-0 sm:mx-auto sm:w-full sm:max-w-2xl md:mt-0 md:max-w-none">
            <div className="bg-white dark:bg-slate-900 py-6 px-5 shadow-xl border border-slate-200 dark:border-slate-800 rounded-2xl sm:px-8 transition-colors">
              {/* ========================================================= */}
              {/* SCREEN 1: LOGIN */}
              {/* ========================================================= */}
              <LoginPanel />
              {/* ========================================================= */}
              {/* SCREEN 2: FORGOT PASSWORD */}
              {/* ========================================================= */}
              <RecoveryPanel />
              {/* ========================================================= */}
              {/* SCREEN 3: ACCEPT INVITATION & REGISTER */}
              {/* ========================================================= */}
              <RegistrationPanel />
            </div>

            {onCancel && (
              <div className="mt-4 text-center">
                <button
                  type="button"
                  onClick={onCancel}
                  disabled={model.isRegistering}
                  className="text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition font-medium cursor-pointer disabled:cursor-wait disabled:opacity-60"
                >
                  ← Return to platform
                </button>
              </div>
            )}

            {/* Clinical Disclaimer & Emergency Line */}
            <div className="mt-5 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400 space-y-1">
              <p>Johns Hopkins Medicine • {CLINIC_NAME}</p>
              <p>
                In a life-threatening crisis, dial <strong>911</strong>{' '}
                immediately.
              </p>
            </div>
          </div>
        </div>
      </main>
    </AuthStateContext.Provider>
  );
};
