-- Migration: 0001_recruiter_settings
-- Creates the recruiter_settings table for per-user settings persistence.
-- Run with: npm run db:migrate

CREATE TABLE IF NOT EXISTS "recruiter_settings" (
  "id"         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id"    UUID NOT NULL UNIQUE REFERENCES "users"("id") ON DELETE CASCADE,
  "settings"   JSONB NOT NULL DEFAULT '{}',
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS "recruiter_settings_user_id_idx"
  ON "recruiter_settings"("user_id");