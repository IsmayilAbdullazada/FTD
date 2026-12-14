import type { CarePartnerDetails } from '../lib/carePartnerDetails';
import {
  ApiError,
  apiFetch,
  requestJson,
  safeFetchJson,
} from '@/shared/api/httpClient';
import { Condition, CurrentUser } from '@/types';

interface AuthResponse {
  success: boolean;
  user: CurrentUser;
}

interface ForgotPasswordResponse {
  success: boolean;
  message: string;
  requiresEmailLink?: boolean;
}

interface InvitationResponse {
  valid: boolean;
  invitation: {
    email: string;
    firstName: string;
    lastName: string;
    condition: Condition;
    primaryCohortSlug: string;
  };
}

export interface IssueInvitationPayload {
  email: string;
  firstName?: string;
  lastName?: string;
  clinicPatientId?: string;
  primaryCohortSlug: string;
  condition: Condition;
  phoneNumber?: string;
}

export interface IssuedInvitation {
  invitationId: string;
  inviteToken: string;
  inviteExpiresAt: string;
  registrationUrl: string;
  status: string;
  emailSent?: boolean;
  emailPreviewUrl?: string;
  emailError?: string;
}

export const authApi = {
  login(payload: {
    identifier: string;
    password?: string;
    rememberMe?: boolean;
  }): Promise<AuthResponse> {
    return requestJson<AuthResponse>(
      '/api/v1/auth/login',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      },
      'Failed to authenticate.',
    );
  },

  async logout(): Promise<void> {
    await apiFetch('/api/v1/auth/logout', { method: 'POST' }).catch(
      () => undefined,
    );
  },

  forgotPassword(email: string): Promise<ForgotPasswordResponse> {
    return requestJson<ForgotPasswordResponse>(
      '/api/v1/auth/forgot-password',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      },
      'Failed to request password reset.',
    );
  },

  passwordResetContext(token: string): Promise<{ requiresProfile: boolean }> {
    return requestJson(
      '/api/v1/auth/password-reset-context',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      },
      'Reset link is invalid or expired. Request a new link.',
    );
  },

  resetPassword(payload: {
    token: string;
    newPassword: string;
    guidelinesAccepted: true;
    carePartnerDetails?: CarePartnerDetails;
  }): Promise<{ success: boolean; message: string }> {
    return requestJson(
      '/api/v1/auth/reset-password',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      },
      'Failed to update password.',
    );
  },

  changePassword(payload: {
    currentPassword: string;
    newPassword: string;
  }): Promise<{ success: boolean; message: string }> {
    return requestJson(
      '/api/v1/auth/change-password',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      },
      'Failed to change password.',
    );
  },

  getInvitation(token: string): Promise<InvitationResponse> {
    return requestJson(
      `/api/v1/auth/invitations/${encodeURIComponent(token)}`,
      undefined,
      'Invitation not found or expired.',
    );
  },

  async registerWithInvite(payload: {
    token: string;
    carePartnerDetails: CarePartnerDetails;
    guidelinesAccepted: true;
    password?: string;
    firstName?: string;
    lastName?: string;
    phoneNumber?: string;
  }): Promise<AuthResponse> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30_000);
    try {
      return await requestJson<AuthResponse>(
        '/api/v1/auth/register',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: controller.signal,
        },
        'Registration failed.',
      );
    } catch (error) {
      if (controller.signal.aborted)
        throw new ApiError(
          'Account setup is taking longer than expected. Please try signing in with the invited email before using this invitation again.',
          408,
          'REGISTRATION_TIMEOUT',
        );
      throw error;
    } finally {
      clearTimeout(timeout);
    }
  },

  issueInvitation(payload: IssueInvitationPayload): Promise<IssuedInvitation> {
    return safeFetchJson('/api/v1/auth/invitations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  },
};
