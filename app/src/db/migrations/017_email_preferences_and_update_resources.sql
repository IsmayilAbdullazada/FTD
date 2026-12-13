ALTER TABLE users ADD COLUMN email_preferences TEXT[];

ALTER TABLE clinic_updates
  ADD COLUMN section TEXT NOT NULL DEFAULT 'RESOURCES'
    CHECK (section IN ('RESOURCES', 'RESEARCH_PARTICIPATION')),
  ADD COLUMN attachment_name TEXT,
  ADD COLUMN attachment_storage_name TEXT REFERENCES guide_uploads(storage_name);

UPDATE clinic_updates SET section = 'RESEARCH_PARTICIPATION'
  WHERE category = 'CLINICAL_TRIAL';

CREATE INDEX clinic_updates_attachment_idx
  ON clinic_updates(attachment_storage_name);
