import { Router } from 'express';
import { z } from 'zod';
import { query, transaction } from '../../config/db.js';
import { asyncHandler, HttpError } from '../../lib/http.js';
import { isStaffRole } from '../../lib/roles.js';
import { authenticateToken, requireStaff } from '../../middleware/auth.js';
import { parsePdfUpload, uploadAttachmentPdf } from '../guides/pdfUpload.js';
import { httpUrl } from '../../lib/urlValidation.js';

const router = Router();
router.use(authenticateToken);
type UpdateRow = import('pg').QueryResultRow & {
  id: string;
  title: string;
  summary: string;
  body: string;
  category: string;
  section: string;
  condition: string;
  trial_status: string | null;
  external_url: string | null;
  attachment_name: string | null;
  attachment_storage_name: string | null;
  author_id: string;
  created_at: Date;
};

function serializeUpdate(row: UpdateRow) {
  return {
    id: row.id,
    title: row.title,
    summary: row.summary,
    body: row.body,
    category: row.category,
    section: row.section,
    condition: row.condition,
    trialStatus: row.trial_status ?? undefined,
    externalUrl: row.external_url ?? undefined,
    attachment: row.attachment_storage_name
      ? {
          fileName: row.attachment_name,
          pdfUrl: `/uploads/guides/${row.attachment_storage_name}`,
        }
      : undefined,
    authorId: row.author_id,
    createdAt: row.created_at,
  };
}

router.get(
  '/updates',
  asyncHandler(async (req, res) => {
    const result = await query<UpdateRow>(
      `SELECT cu.* FROM clinic_updates cu JOIN users u ON u.id=$1
       WHERE $2::boolean OR cu.condition IN(u.condition,'BOTH') ORDER BY cu.created_at DESC`,
      [req.user!.id, isStaffRole(req.user!.role)],
    );
    res.json(result.rows.map(serializeUpdate));
  }),
);
router.post(
  '/updates/attachments',
  requireStaff,
  parsePdfUpload,
  uploadAttachmentPdf,
);
router.post(
  '/updates',
  requireStaff,
  asyncHandler(async (req, res) => {
    const input = z
      .object({
        title: z.string().trim().min(3),
        summary: z.string().trim().min(3),
        body: z.string().trim().min(3),
        category: z.enum([
          'CLINICAL_TRIAL',
          'MEDICATION',
          'RESEARCH',
          'ANNOUNCEMENT',
        ]),
        section: z.enum(['RESOURCES', 'RESEARCH_PARTICIPATION']).optional(),
        condition: z.enum(['FTD', 'AD', 'BOTH']),
        trialStatus: z.enum(['RECRUITING', 'CLOSED']).optional(),
        externalUrl: httpUrl.or(z.literal('')).optional(),
        attachment: z
          .object({
            fileName: z.string().min(1).max(255),
            pdfUrl: z
              .string()
              .regex(/^\/uploads\/guides\/guide_[a-f0-9-]{36}\.pdf$/),
          })
          .optional(),
      })
      .parse(req.body);
    const storageName = input.attachment?.pdfUrl.split('/').at(-1);
    const update = await transaction(async (client) => {
      if (storageName) {
        const upload = await client.query(
          `SELECT 1 FROM guide_uploads WHERE storage_name=$1 AND uploaded_by=$2
           AND created_at > NOW() - INTERVAL '23 hours' FOR KEY SHARE`,
          [storageName, req.user!.id],
        );
        if (!upload.rowCount)
          throw new HttpError(
            400,
            'Select a PDF uploaded by your account within the last 23 hours',
          );
      }
      const { rows } = await client.query<UpdateRow>(
        `INSERT INTO clinic_updates(
           title,summary,body,category,condition,trial_status,external_url,author_id,
           section,attachment_name,attachment_storage_name
         ) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
        [
          input.title,
          input.summary,
          input.body,
          input.category,
          input.condition,
          input.trialStatus ?? null,
          input.externalUrl || null,
          req.user!.id,
          input.section ??
            (input.category === 'CLINICAL_TRIAL'
              ? 'RESEARCH_PARTICIPATION'
              : 'RESOURCES'),
          input.attachment?.fileName ?? null,
          storageName ?? null,
        ],
      );
      return rows[0];
    });
    res.status(201).json(serializeUpdate(update));
  }),
);
router.delete(
  '/updates/:id',
  requireStaff,
  asyncHandler(async (req, res) => {
    const r = await query(
      `DELETE FROM clinic_updates WHERE id=$1 RETURNING id`,
      [req.params.id],
    );
    if (!r.rows[0]) throw new HttpError(404, 'Update not found');
    res.json({ success: true });
  }),
);

router.get(
  '/events',
  asyncHandler(async (req, res) => {
    const user = await query(`SELECT condition FROM users WHERE id=$1`, [
      req.user!.id,
    ]);
    const condition = isStaffRole(req.user!.role)
      ? null
      : user.rows[0]?.condition;
    const result = await query(
      `SELECT * FROM calendar_events WHERE $1::text IS NULL OR condition IS NULL OR condition IN($1,'BOTH') ORDER BY starts_at`,
      [condition],
    );
    res.json(
      result.rows.map((r) => ({
        id: r.id,
        title: r.title,
        type: r.type,
        startsAt: r.starts_at,
        location: r.location,
        description: r.description ?? undefined,
        authorId: r.author_id,
        condition: r.condition ?? undefined,
      })),
    );
  }),
);
router.post(
  '/events',
  requireStaff,
  asyncHandler(async (req, res) => {
    const i = z
      .object({
        title: z.string().min(3),
        type: z.enum(['CARE_PARTNER_CONFERENCE', 'SUPPORT_GROUP', 'SOCIAL']),
        startsAt: z.coerce.date(),
        location: z.string().min(2),
        description: z.string().optional(),
        condition: z.enum(['FTD', 'AD', 'BOTH']).optional(),
      })
      .parse(req.body);
    const r = (
      await query(
        `INSERT INTO calendar_events(title,type,starts_at,location,description,condition,author_id)
    VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
        [
          i.title,
          i.type,
          i.startsAt,
          i.location,
          i.description ?? null,
          i.condition ?? null,
          req.user!.id,
        ],
      )
    ).rows[0];
    res.status(201).json({
      id: r.id,
      title: r.title,
      type: r.type,
      startsAt: r.starts_at,
      location: r.location,
      description: r.description ?? undefined,
      authorId: r.author_id,
      condition: r.condition ?? undefined,
    });
  }),
);
router.delete(
  '/events/:id',
  requireStaff,
  asyncHandler(async (req, res) => {
    const r = await query(
      `DELETE FROM calendar_events WHERE id=$1 RETURNING id`,
      [req.params.id],
    );
    if (!r.rows[0]) throw new HttpError(404, 'Event not found');
    res.json({ success: true });
  }),
);
export default router;
