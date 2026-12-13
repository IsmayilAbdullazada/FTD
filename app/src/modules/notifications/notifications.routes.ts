import { Router } from 'express';
import { z } from 'zod';
import { getEmailPreferences } from '../../services/emailPreferences.js';
import { query } from '../../config/db.js';
import { asyncHandler, HttpError } from '../../lib/http.js';
import { authenticateToken } from '../../middleware/auth.js';

function emailPreferenceResponse(role: string, stored: string[] | null) {
  const options = getEmailPreferences(role, stored);
  return {
    options,
    enabled: options
      .filter((option) => !option.required && option.enabled)
      .map((option) => option.id),
  };
}

const router = Router();
router.use(authenticateToken);
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const result = await query(
      `SELECT * FROM notifications WHERE recipient_user_id=$1 ORDER BY created_at DESC LIMIT 100`,
      [req.user!.id],
    );
    const messages = result.rows.map((r) => ({
      id: r.id,
      recipientUserId: r.recipient_user_id,
      title: r.title,
      message: r.message,
      type: r.type,
      kind: r.kind ?? undefined,
      context: r.context ?? {},
      createdAt: r.created_at,
      read: Boolean(r.read_at),
    }));
    res.json({ unreadCount: messages.filter((m) => !m.read).length, messages });
  }),
);
router.get(
  '/email-preferences',
  asyncHandler(async (req, res) => {
    const { id, role } = req.user!;
    const result = await query(
      'SELECT email_preferences FROM users WHERE id=$1',
      [id],
    );
    if (!result.rows[0]) throw new HttpError(404, 'User not found');
    res.json(emailPreferenceResponse(role, result.rows[0].email_preferences));
  }),
);
router.put(
  '/email-preferences',
  asyncHandler(async (req, res) => {
    const { id, role } = req.user!;
    const options = getEmailPreferences(role, null).filter(
      (option) => !option.required,
    );
    const allowed = new Set(options.map((option) => option.id));
    const { enabled } = z
      .object({
        enabled: z
          .array(
            z
              .string()
              .refine(
                (id) => allowed.has(id),
                'Unknown notification preference',
              ),
          )
          .max(allowed.size),
      })
      .parse(req.body);
    const preferences = [...new Set(enabled)];
    const updated = await query(
      'UPDATE users SET email_preferences=$1 WHERE id=$2 AND is_active RETURNING id',
      [preferences, id],
    );
    if (!updated.rowCount) throw new HttpError(404, 'User not found');
    res.json(emailPreferenceResponse(role, preferences));
  }),
);
router.post(
  '/:id/read',
  asyncHandler(async (req, res) => {
    const result = await query(
      `UPDATE notifications SET read_at=COALESCE(read_at,NOW()) WHERE id=$1 AND recipient_user_id=$2 RETURNING id`,
      [req.params.id, req.user!.id],
    );
    if (!result.rows[0]) throw new HttpError(404, 'Notification not found');
    res.json({ success: true });
  }),
);
export default router;
