import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_payload_jobs_log_task_slug" ADD VALUE 'dataRetention' BEFORE 'schedulePublish';
  ALTER TYPE "public"."enum_payload_jobs_task_slug" ADD VALUE 'dataRetention' BEFORE 'schedulePublish';
  ALTER TABLE "topic_suggestions" ADD COLUMN "retention_hold" boolean DEFAULT false;
  ALTER TABLE "topic_suggestions" ADD COLUMN "retention_warned_at" timestamp(3) with time zone;
  ALTER TABLE "guest_applications" ADD COLUMN "retention_hold" boolean DEFAULT false;
  ALTER TABLE "guest_applications" ADD COLUMN "retention_warned_at" timestamp(3) with time zone;
  ALTER TABLE "site_settings" ADD COLUMN "retention_enabled" boolean DEFAULT false;
  ALTER TABLE "site_settings" ADD COLUMN "retention_months" numeric DEFAULT 12;
  ALTER TABLE "site_settings" ADD COLUMN "retention_warn_days" numeric DEFAULT 30;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload_jobs_log" ALTER COLUMN "task_slug" SET DATA TYPE text;
  DROP TYPE "public"."enum_payload_jobs_log_task_slug";
  CREATE TYPE "public"."enum_payload_jobs_log_task_slug" AS ENUM('inline', 'syncYouTube', 'schedulePublish');
  ALTER TABLE "payload_jobs_log" ALTER COLUMN "task_slug" SET DATA TYPE "public"."enum_payload_jobs_log_task_slug" USING "task_slug"::"public"."enum_payload_jobs_log_task_slug";
  ALTER TABLE "payload_jobs" ALTER COLUMN "task_slug" SET DATA TYPE text;
  DROP TYPE "public"."enum_payload_jobs_task_slug";
  CREATE TYPE "public"."enum_payload_jobs_task_slug" AS ENUM('inline', 'syncYouTube', 'schedulePublish');
  ALTER TABLE "payload_jobs" ALTER COLUMN "task_slug" SET DATA TYPE "public"."enum_payload_jobs_task_slug" USING "task_slug"::"public"."enum_payload_jobs_task_slug";
  ALTER TABLE "topic_suggestions" DROP COLUMN "retention_hold";
  ALTER TABLE "topic_suggestions" DROP COLUMN "retention_warned_at";
  ALTER TABLE "guest_applications" DROP COLUMN "retention_hold";
  ALTER TABLE "guest_applications" DROP COLUMN "retention_warned_at";
  ALTER TABLE "site_settings" DROP COLUMN "retention_enabled";
  ALTER TABLE "site_settings" DROP COLUMN "retention_months";
  ALTER TABLE "site_settings" DROP COLUMN "retention_warn_days";`)
}
