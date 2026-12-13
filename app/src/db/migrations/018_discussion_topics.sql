ALTER TABLE posts ADD COLUMN topic TEXT NOT NULL DEFAULT 'Other';

-- Earlier versions used category names as titles. Preserve every title and
-- recover the category wherever it was already recorded as the title.
UPDATE posts SET topic = title
  WHERE title IN (
    'Behavior management',
    'Hygiene management',
    'Incontinence management',
    'Local support groups',
    'Day program',
    'Companion care',
    'Activities',
    'Safety',
    'Residential facility',
    'Therapist',
    'PT/OT/Speech',
    'Care manager',
    'Social worker',
    'Elder care attorney',
    'Financial planner',
    'Useful products',
    'Useful services',
    'Friendly help',
    'Social get together',
    'Other'
  );

ALTER TABLE posts ADD CONSTRAINT posts_topic_check CHECK (
  topic IN (
    'Behavior management',
    'Hygiene management',
    'Incontinence management',
    'Local support groups',
    'Day program',
    'Companion care',
    'Activities',
    'Safety',
    'Residential facility',
    'Therapist',
    'PT/OT/Speech',
    'Care manager',
    'Social worker',
    'Elder care attorney',
    'Financial planner',
    'Useful products',
    'Useful services',
    'Friendly help',
    'Social get together',
    'Other'
  )
);
