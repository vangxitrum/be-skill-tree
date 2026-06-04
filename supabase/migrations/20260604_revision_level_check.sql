-- Migration: Revision & Level Check tables
-- Run this in your Supabase dashboard: SQL Editor → New query → paste → Run

-- Flashcard progress: one row per (user, skill)
CREATE TABLE IF NOT EXISTS flashcard_progress (
  skill_id    TEXT        NOT NULL,
  uid         UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  card_states JSONB       NOT NULL DEFAULT '{}',
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (skill_id, uid)
);

-- Per-skill level assessment
CREATE TABLE IF NOT EXISTS level_assessment (
  skill_id       TEXT        NOT NULL,
  uid            UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  level          TEXT        NOT NULL,
  quiz_data      JSONB       NOT NULL DEFAULT '{}',
  checklist_data JSONB       NOT NULL DEFAULT '{}',
  assessed_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (skill_id, uid)
);

-- Global level assessment: one row per user
CREATE TABLE IF NOT EXISTS global_level_assessment (
  uid         UUID        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  level       TEXT        NOT NULL,
  score_data  JSONB       NOT NULL DEFAULT '{}',
  assessed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Row-Level Security
ALTER TABLE flashcard_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own flashcard progress"
  ON flashcard_progress FOR ALL
  USING (auth.uid() = uid)
  WITH CHECK (auth.uid() = uid);

ALTER TABLE level_assessment ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own level assessments"
  ON level_assessment FOR ALL
  USING (auth.uid() = uid)
  WITH CHECK (auth.uid() = uid);

ALTER TABLE global_level_assessment ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own global level"
  ON global_level_assessment FOR ALL
  USING (auth.uid() = uid)
  WITH CHECK (auth.uid() = uid);
