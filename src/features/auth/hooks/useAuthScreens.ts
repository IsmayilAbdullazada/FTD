import {
  emptyCarePartnerDetails,
  parseCarePartnerDetails,
} from '../lib/carePartnerDetails';
import { invitationToken } from '../lib/invitationToken';
import { authApi } from '@/features/auth/api/authApi';
import { ApiError } from '@/shared/api/httpClient';
import { reportError } from '@/shared/lib/logger';
import { Condition, CurrentUser } from '@/types';
import React, { useEffect, useRef, useState } from 'react';

export interface AuthScreensProps {
  onLoginSuccess: (user: CurrentUser) => void;
  initialMode?: 'login' | 'forgot-password' | 'register';
  initialToken?: string;
  onCancel?: () => void;
  sessionNotice?: string | null;
}

export function useAuthScreens({
  onLoginSuccess,
  initialMode = 'login',
  initialToken,
}: AuthScreensProps) {
  const [mode, setMode] = useState<'login' | 'forgot-password' | 'register'>(
    initialMode,
  );
  const [showPassword, setShowPassword] = useState(false);

  // Login Form State
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginSuccessMessage, setLoginSuccessMessage] = useState<string | null>(
    null,
  );

  // Forgot Password State
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotStep, setForgotStep] = useState<'request' | 'reset'>('request');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSendingReset, setIsSendingReset] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);
  const [resetSuccessMessage, setResetSuccessMessage] = useState<string | null>(
    null,
  );
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [resetContextAttempt, setResetContextAttempt] = useState(0);
  const [resetContextRetryable, setResetContextRetryable] = useState(false);
  const recoveryOperation = useRef(0);
  useEffect(() => {
    setIsSendingReset(false);
    return () => {
      recoveryOperation.current += 1;
    };
  }, [mode, forgotStep, resetToken, resetContextAttempt]);

  const [registration, setRegistration] = useState({
    step: 'details' as 'details' | 'password',
    details: { ...emptyCarePartnerDetails },
    acceptedGuidelines: false,
  });
  const [recovery, setRecovery] = useState({
    stage: 'checking' as 'checking' | 'details' | 'password' | 'invalid',
    requiresProfile: false,
    details: { ...emptyCarePartnerDetails },
    acceptedGuidelines: false,
  });
  useEffect(() => {
    setResetContextRetryable(false);
    if (!resetToken) {
      setNewPassword('');
      setConfirmPassword('');
      setRecovery({
        stage: 'checking',
        requiresProfile: false,
        details: { ...emptyCarePartnerDetails },
        acceptedGuidelines: false,
      });
      return;
    }
    let cancelled = false;
    setResetError(null);
    setResetSuccessMessage(null);
    setNewPassword('');
    setConfirmPassword('');
    setRecovery({
      stage: 'checking',
      requiresProfile: false,
      details: { ...emptyCarePartnerDetails },
      acceptedGuidelines: false,
    });
    authApi
      .passwordResetContext(resetToken)
      .then((context) => {
        if (!cancelled) {
          setRecovery((previous) => ({
            ...previous,
            requiresProfile: context.requiresProfile,
            stage: context.requiresProfile ? 'details' : 'password',
          }));
          setResetSuccessMessage(
            context.requiresProfile
              ? 'Complete your care partner details before choosing a new password.'
              : 'Choose a new password for your account.',
          );
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setRecovery((previous) => ({ ...previous, stage: 'invalid' }));
          setResetSuccessMessage(null);
          setResetContextRetryable(
            !(
              error instanceof ApiError &&
              error.status < 500 &&
              error.status !== 429
            ),
          );
          setResetError(
            error instanceof Error
              ? error.message
              : 'Could not check this reset link. Request a new link.',
          );
        }
      });
    return () => {
      cancelled = true;
    };
  }, [resetToken, resetContextAttempt]);
  useEffect(() => {
    if (mode === 'login') {
      setRegistration({
        step: 'details',
        details: { ...emptyCarePartnerDetails },
        acceptedGuidelines: false,
      });
      setRegisterPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setResetToken(null);
      setForgotStep('request');
      setRecovery({
        stage: 'checking',
        requiresProfile: false,
        details: { ...emptyCarePartnerDetails },
        acceptedGuidelines: false,
      });
    }
  }, [mode]);

  // Invite / Register State
  const [inviteToken, setInviteTokenValue] = useState(initialToken || '');
  const [inviteData, setInviteData] = useState<{
    email: string;
    firstName: string;
    lastName: string;
    condition: Condition;
    primaryCohortSlug: string;
  } | null>(null);
  const [loadingInvite, setLoadingInvite] = useState(false);
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerError, setRegisterError] = useState<string | null>(null);
  const [isRegistering, setIsRegistering] = useState(false);
  const invitationOperation = useRef(0);
  const registrationOperation = useRef(0);

  useEffect(() => {
    if (mode !== 'register') {
      invitationOperation.current += 1;
      registrationOperation.current += 1;
      setInviteTokenValue('');
      setInviteData(null);
      setLoadingInvite(false);
      setIsRegistering(false);
      setRegisterError(null);
      setRegisterPassword('');
      setRegistration({
        step: 'details',
        details: { ...emptyCarePartnerDetails },
        acceptedGuidelines: false,
      });
    }
  }, [mode]);
  useEffect(
    () => () => {
      invitationOperation.current += 1;
      registrationOperation.current += 1;
    },
    [],
  );

  const setInviteToken = (value: string) => {
    invitationOperation.current += 1;
    setLoadingInvite(false);
    setRegisterError(null);
    setInviteTokenValue(value);
  };
  const resetInvitation = () => {
    invitationOperation.current += 1;
    registrationOperation.current += 1;
    setInviteTokenValue('');
    setInviteData(null);
    setLoadingInvite(false);
    setRegisterPassword('');
    setRegisterError(null);
    setRegistration({
      step: 'details',
      details: { ...emptyCarePartnerDetails },
      acceptedGuidelines: false,
    });
  };

  // If initialToken was provided, switch to register mode and load invitation
  useEffect(() => {
    if (initialToken) {
      setMode('register');
      setInviteTokenValue(initialToken);
      loadInvitation(initialToken);
    }
  }, [initialToken]);

  useEffect(() => {
    const consumeResetLink = () => {
      const params = new URLSearchParams(window.location.search);
      const fragment = new URLSearchParams(window.location.hash.slice(1));
      const resetTokenParam =
        fragment.get('resetToken') ?? params.get('resetToken');
      const resetEmailParam = params.get('email');
      if (!resetTokenParam) return;
      setMode('forgot-password');
      setForgotStep('reset');
      setForgotEmail(resetEmailParam || '');
      setResetToken(resetTokenParam);
      setResetContextAttempt((attempt) => attempt + 1);
      const cleanUrl = new URL(window.location.href);
      cleanUrl.searchParams.delete('resetToken');
      cleanUrl.searchParams.delete('email');
      fragment.delete('resetToken');
      cleanUrl.hash = fragment.toString();
      window.history.replaceState(
        window.history.state,
        '',
        cleanUrl.toString(),
      );
    };
    consumeResetLink();
    window.addEventListener('hashchange', consumeResetLink);
    window.addEventListener('popstate', consumeResetLink);
    return () => {
      window.removeEventListener('hashchange', consumeResetLink);
      window.removeEventListener('popstate', consumeResetLink);
    };
  }, []);

  const loadInvitation = async (token: string) => {
    const operation = ++invitationOperation.current;
    registrationOperation.current += 1;
    setIsRegistering(false);
    setLoadingInvite(true);
    setRegisterError(null);
    setInviteData(null);
    setRegisterPassword('');
    setRegistration({
      step: 'details',
      details: { ...emptyCarePartnerDetails },
      acceptedGuidelines: false,
    });
    try {
      const normalized = invitationToken(token);
      if (!normalized)
        throw new Error('Enter a valid invitation code or link.');
      setInviteTokenValue(normalized);
      const res = await authApi.getInvitation(normalized);
      if (operation !== invitationOperation.current) return;
      setInviteData(res.invitation);
      setRegisterPassword('');
      setRegistration({
        step: 'details',
        details: { ...emptyCarePartnerDetails },
        acceptedGuidelines: false,
      });
    } catch (err: unknown) {
      if (operation !== invitationOperation.current) return;
      reportError('Failed to load invitation:', err);
      setRegisterError(
        (err instanceof TypeError || err instanceof SyntaxError
          ? 'Could not check this invitation. Check your connection and try again.'
          : err instanceof Error
            ? err.message
            : undefined) || 'Invitation not found or expired.',
      );
    } finally {
      if (operation === invitationOperation.current) setLoadingInvite(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginIdentifier.trim()) {
      setLoginError('Please enter your email or Clinic Patient ID.');
      return;
    }

    setIsLoggingIn(true);
    setLoginError(null);
    setLoginSuccessMessage(null);
    try {
      const res = await authApi.login({
        identifier: loginIdentifier.trim(),
        password: loginPassword,
        rememberMe,
      });
      onLoginSuccess(res.user);
    } catch (err: unknown) {
      reportError('Login error:', err);
      setLoginError(
        (err instanceof Error ? err.message : undefined) ||
          'Invalid credentials. Please verify your email/ID and password.',
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleRequestPasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim()) {
      setResetError('Please enter your registered email address.');
      return;
    }

    const operation = ++recoveryOperation.current;
    setIsSendingReset(true);
    setResetError(null);
    setResetSuccessMessage(null);
    try {
      await authApi.forgotPassword(forgotEmail.trim());
      if (operation !== recoveryOperation.current) return;
      setResetToken(null);
      setResetSuccessMessage(
        'If the account exists, open the password reset link sent by email.',
      );
    } catch (err: unknown) {
      if (operation !== recoveryOperation.current) return;
      reportError('Password reset request failed:', err);
      setResetError(
        (err instanceof Error ? err.message : undefined) ||
          'Could not send recovery email. Please check the address.',
      );
    } finally {
      if (operation === recoveryOperation.current) setIsSendingReset(false);
    }
  };

  const handleConfirmPasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSendingReset) return;
    if (!resetToken) {
      setResetError('Reset link is missing. Request a new link.');
      return;
    }
    const details = recovery.requiresProfile
      ? parseCarePartnerDetails(recovery.details)
      : undefined;
    if (
      recovery.stage !== 'password' ||
      (recovery.requiresProfile && !details)
    ) {
      setResetError(
        'Complete your care partner details before setting your password.',
      );
      return;
    }
    if (!newPassword || newPassword.length < 8 || newPassword.length > 128) {
      setResetError('Please choose a new password with 8 to 128 characters.');
      return;
    }
    if (!confirmPassword) {
      setResetError('Please confirm your new password.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setResetError('Passwords do not match. Please re-enter.');
      return;
    }
    if (!recovery.acceptedGuidelines) {
      setResetError('Please read and agree to the Community Guidelines.');
      return;
    }

    const operation = ++recoveryOperation.current;
    setIsSendingReset(true);
    setResetError(null);
    try {
      await authApi.resetPassword({
        token: resetToken,
        newPassword,
        guidelinesAccepted: true,
        ...(details ? { carePartnerDetails: details } : {}),
      });

      if (operation !== recoveryOperation.current) return;
      setMode('login');
      setLoginIdentifier(forgotEmail.trim());
      setLoginPassword('');
      setLoginError(null);
      setLoginSuccessMessage(
        'Your password has been reset. Sign in with your new password.',
      );
      setNewPassword('');
      setConfirmPassword('');
      setResetToken(null);
      setForgotStep('request');
      setResetSuccessMessage(null);
      const cleanUrl = new URL(window.location.href);
      cleanUrl.searchParams.set('tab', 'login');
      cleanUrl.searchParams.delete('resetToken');
      cleanUrl.searchParams.delete('email');
      window.history.replaceState(
        window.history.state,
        '',
        cleanUrl.toString(),
      );
    } catch (err: unknown) {
      if (operation !== recoveryOperation.current) return;
      reportError('Reset confirmation failed:', err);
      setResetError(
        (err instanceof Error ? err.message : undefined) ||
          'Reset link is invalid or expired. Request a new link.',
      );
    } finally {
      if (operation === recoveryOperation.current) setIsSendingReset(false);
    }
  };

  const handleCompleteRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isRegistering) return;
    if (!inviteToken.trim()) {
      setRegisterError('Invitation token is required.');
      return;
    }
    const details = parseCarePartnerDetails(registration.details);
    if (!details) {
      setRegisterError(
        'Complete all five care partner details before setting your password.',
      );
      return;
    }
    if (
      !registerPassword ||
      registerPassword.length < 8 ||
      registerPassword.length > 128
    ) {
      setRegisterError('Please choose a password with 8 to 128 characters.');
      return;
    }
    if (!registration.acceptedGuidelines) {
      setRegisterError('Please read and agree to the Community Guidelines.');
      return;
    }

    const operation = ++registrationOperation.current;
    setIsRegistering(true);
    setRegisterError(null);
    try {
      const res = await authApi.registerWithInvite({
        token: invitationToken(inviteToken),
        password: registerPassword,
        carePartnerDetails: details,
        guidelinesAccepted: true,
        firstName: inviteData?.firstName,
        lastName: inviteData?.lastName,
      });

      if (operation !== registrationOperation.current) return;
      setInviteData(null);
      setInviteTokenValue('');
      setRegisterError(null);
      onLoginSuccess(res.user);
    } catch (err: unknown) {
      if (operation !== registrationOperation.current) return;
      reportError('Registration failed:', err);
      setRegisterError(
        (err instanceof ApiError && err.status === 409
          ? 'An account with these details already exists. Try signing in, or contact your care team for help.'
          : err instanceof TypeError || err instanceof SyntaxError
            ? 'Could not complete account setup. Check your connection, then try signing in with the invited email.'
            : err instanceof Error
              ? err.message
              : undefined) ||
          'Could not complete registration. Token may be invalid.',
      );
    } finally {
      if (operation === registrationOperation.current) setIsRegistering(false);
    }
  };

  return {
    registration,
    setRegistration,
    recovery,
    setRecovery,
    mode,
    setMode,
    showPassword,
    setShowPassword,
    loginIdentifier,
    setLoginIdentifier,
    loginPassword,
    setLoginPassword,
    rememberMe,
    setRememberMe,
    isLoggingIn,
    setIsLoggingIn,
    loginError,
    setLoginError,
    loginSuccessMessage,
    forgotEmail,
    setForgotEmail,
    forgotStep,
    setForgotStep,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    isSendingReset,
    setIsSendingReset,
    resetError,
    setResetError,
    resetSuccessMessage,
    setResetSuccessMessage,
    resetToken,
    setResetToken,
    resetContextRetryable,
    retryResetContext: () => setResetContextAttempt((attempt) => attempt + 1),
    inviteToken,
    setInviteToken,
    resetInvitation,
    inviteData,
    setInviteData,
    loadingInvite,
    setLoadingInvite,
    registerPassword,
    setRegisterPassword,
    registerError,
    setRegisterError,
    isRegistering,
    setIsRegistering,
    loadInvitation,
    handleLogin,
    handleRequestPasswordReset,
    handleConfirmPasswordReset,
    handleCompleteRegistration,
  };
}
