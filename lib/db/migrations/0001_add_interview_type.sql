CREATE TYPE "public"."interview_type" AS ENUM('Screening', 'Technical', 'HR / Final');--> statement-breakpoint
ALTER TABLE "candidates" ADD COLUMN "interview_type" "interview_type" DEFAULT 'Screening' NOT NULL;--> statement-breakpoint
ALTER TABLE "candidates" DROP CONSTRAINT IF EXISTS "candidates_interview_type_interview_type_check";--> statement-breakpoint