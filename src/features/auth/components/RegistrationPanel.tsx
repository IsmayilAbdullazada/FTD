import { Button } from '@/shared/components/Button';
import { GuidelinesAcknowledgment } from '@/features/policies/components/GuidelinesAcknowledgment';
import { CarePartnerDetailsFields } from './CarePartnerDetailsFields';
import { parseCarePartnerDetails } from '../lib/carePartnerDetails';
import { useAuthState } from '../hooks/AuthStateContext';
import { Fragment } from 'react';
import { AlertCircle, ArrowLeft, ShieldCheck, UserCheck } from 'lucide-react';

export function RegistrationPanel() {
  const {
    registration,
    setRegistration,
    mode,
    setMode,
    setLoginIdentifier,
    inviteToken,
    setInviteToken,
    inviteData,
    loadingInvite,
    registerPassword,
    setRegisterPassword,
    registerError,
    setRegisterError,
    isRegistering,
    loadInvitation,
    resetInvitation,
    handleCompleteRegistration,
  } = useAuthState();

  return (
    <>
      {mode === 'register' && (
        <div className="space-y-4">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <button
              type="button"
              onClick={() => {
                if (inviteData) setLoginIdentifier(inviteData.email);
                setMode('login');
                setRegisterError(null);
              }}
              disabled={isRegistering}
              className="inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white mb-2 cursor-pointer disabled:cursor-wait disabled:opacity-60"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to sign in</span>
            </button>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <span>Join Care Partner Connect</span>
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              {inviteData
                ? 'Welcome! First, tell us about yourself and the person you support. Then set your password and review the Community Guidelines.'
                : 'Paste the invitation code or link sent to your email to get started.'}
            </p>
          </div>

          {registerError && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-sm flex items-start gap-2 animate-in fade-in"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="flex-1">{registerError}</div>
            </div>
          )}

          {!inviteData && (
            <form
              className="space-y-2"
              onSubmit={(event) => {
                event.preventDefault();
                void loadInvitation(inviteToken);
              }}
            >
              <label
                htmlFor="invite-code-input"
                className="block text-sm font-semibold text-slate-700 dark:text-slate-300"
              >
                Invite code or link
              </label>
              <div className="flex flex-wrap gap-2">
                <input
                  id="invite-code-input"
                  type="text"
                  required
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={inviteToken}
                  onChange={(e) => setInviteToken(e.target.value.trim())}
                  placeholder="Paste your invite code or link"
                  className={`flex-1 basis-52 min-w-0 px-3.5 py-2.5 text-base ${inviteToken ? 'font-mono' : 'font-sans'} placeholder:font-sans placeholder-slate-400 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#002D72] dark:focus:ring-blue-500`}
                />
                <Button
                  type="submit"
                  variant="primary"
                  disabled={loadingInvite || !inviteToken}
                  className="shrink-0 whitespace-nowrap"
                >
                  {loadingInvite ? 'Checking...' : 'Continue'}
                </Button>
              </div>
            </form>
          )}

          {inviteData && (
            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-700 dark:bg-slate-800/60">
              <p
                role="status"
                className="text-sm text-slate-700 dark:text-slate-200 [overflow-wrap:anywhere]"
              >
                Invitation verified for{' '}
                <strong>
                  {inviteData.email.split(/([@.])/).map((part, index) => (
                    <Fragment key={index}>
                      {part}
                      {(part === '@' || part === '.') && <wbr />}
                    </Fragment>
                  ))}
                </strong>
              </p>
              <Button
                variant="ghost"
                onClick={resetInvitation}
                disabled={isRegistering}
              >
                Use a different invitation
              </Button>
            </div>
          )}

          {inviteData && registration.step === 'details' && (
            <form
              className="space-y-4"
              onSubmit={(event) => {
                event.preventDefault();
                if (!parseCarePartnerDetails(registration.details)) {
                  setRegisterError(
                    'Complete all five fields with valid details.',
                  );
                  return;
                }
                setRegisterError(null);
                setRegistration({ ...registration, step: 'password' });
              }}
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Step 1 of 2 · Your details
              </p>
              <CarePartnerDetailsFields
                value={registration.details}
                onChange={(details) =>
                  setRegistration({ ...registration, details })
                }
              />
              <Button type="submit" variant="primary" className="w-full">
                Continue to password
              </Button>
            </form>
          )}
          {inviteData && registration.step === 'password' && (
            <form
              noValidate
              onSubmit={handleCompleteRegistration}
              className="space-y-4"
              aria-busy={isRegistering}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="min-w-0 flex-1 basis-44 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Step 2 of 2 · Account setup
                </p>
                <Button
                  variant="ghost"
                  disabled={isRegistering}
                  className="shrink-0 whitespace-nowrap"
                  onClick={() =>
                    setRegistration({ ...registration, step: 'details' })
                  }
                >
                  Edit details
                </Button>
              </div>
              {/* The database assigns a unique, neutral public tag during registration */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0 flex-1 basis-56">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Your anonymous user tag
                  </div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-1.5 mt-0.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block shrink-0" />
                    <span>
                      You will receive a tag such as{' '}
                      <span className="whitespace-nowrap">User-123</span>
                    </span>
                  </div>
                </div>
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-700 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-600 shrink-0">
                  Auto-assigned
                </span>
              </div>

              <div>
                <label
                  htmlFor="register-password"
                  className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Password
                </label>
                <input
                  id="register-password"
                  type="password"
                  disabled={isRegistering}
                  required
                  minLength={8}
                  maxLength={128}
                  autoComplete="new-password"
                  value={registerPassword}
                  onChange={(e) => {
                    setRegisterPassword(e.target.value);
                    setRegisterError(null);
                  }}
                  placeholder="At least 8 characters"
                  className="block w-full px-3.5 py-2.5 text-base rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#002D72] dark:focus:ring-blue-500"
                />
              </div>

              <GuidelinesAcknowledgment
                disabled={isRegistering}
                checked={registration.acceptedGuidelines}
                onChange={(acceptedGuidelines) => {
                  setRegistration({ ...registration, acceptedGuidelines });
                  setRegisterError(null);
                }}
              />
              <Button
                type="submit"
                variant="primary"
                className="w-full"
                disabled={isRegistering}
              >
                {isRegistering ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Joining community...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Join Community</span>
                  </>
                )}
              </Button>
            </form>
          )}
        </div>
      )}
    </>
  );
}
