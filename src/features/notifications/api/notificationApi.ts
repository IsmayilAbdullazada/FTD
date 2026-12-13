import { safeFetchJson } from '@/shared/api/httpClient';

import { DirectMessage } from '@/types';

interface EmailPreference {
  id: string;
  label: string;
  description: string;
  required: boolean;
  defaultEnabled: boolean;
}

interface EmailPreferences {
  enabled: string[];
  options: EmailPreference[];
}

export const notificationApi = {
  getEmailPreferences(): Promise<EmailPreferences> {
    return safeFetchJson('/api/v1/notifications/email-preferences');
  },

  saveEmailPreferences(enabled: string[]): Promise<EmailPreferences> {
    return safeFetchJson('/api/v1/notifications/email-preferences', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled }),
    });
  },

  getNotifications(): Promise<{
    unreadCount: number;
    messages: DirectMessage[];
  }> {
    return safeFetchJson('/api/v1/notifications', undefined);
  },

  markNotificationRead(id: string): Promise<{ success: boolean }> {
    return safeFetchJson(`/api/v1/notifications/${id}/read`, {
      method: 'POST',
    });
  },
};
