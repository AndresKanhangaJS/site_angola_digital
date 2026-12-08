import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "guest_applications" ALTER COLUMN "expertise_area" SET DATA TYPE text;
  DROP TYPE "public"."enum_guest_applications_expertise_area";
  CREATE TYPE "public"."enum_guest_applications_expertise_area" AS ENUM('software', 'cloud', 'security', 'ai', 'telecom', 'product', 'fintech', 'startups', 'gov', 'education', 'marketing', 'other');
  ALTER TABLE "guest_applications" ALTER COLUMN "expertise_area" SET DATA TYPE "public"."enum_guest_applications_expertise_area" USING "expertise_area"::"public"."enum_guest_applications_expertise_area";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "guest_applications" ALTER COLUMN "expertise_area" SET DATA TYPE text;
  DROP TYPE "public"."enum_guest_applications_expertise_area";
  CREATE TYPE "public"."enum_guest_applications_expertise_area" AS ENUM('ai', 'software', 'startups', 'fintech', 'security', 'telecom', 'gov', 'education', 'marketing', 'other');
  ALTER TABLE "guest_applications" ALTER COLUMN "expertise_area" SET DATA TYPE "public"."enum_guest_applications_expertise_area" USING "expertise_area"::"public"."enum_guest_applications_expertise_area";`)
}
