import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "posts" ADD COLUMN "views" numeric DEFAULT 0;
  ALTER TABLE "_posts_v" ADD COLUMN "version_views" numeric DEFAULT 0;
  ALTER TABLE "events" ADD COLUMN "views" numeric DEFAULT 0;
  ALTER TABLE "_events_v" ADD COLUMN "version_views" numeric DEFAULT 0;
  CREATE INDEX "posts_views_idx" ON "posts" USING btree ("views");
  CREATE INDEX "_posts_v_version_version_views_idx" ON "_posts_v" USING btree ("version_views");
  CREATE INDEX "events_views_idx" ON "events" USING btree ("views");
  CREATE INDEX "_events_v_version_version_views_idx" ON "_events_v" USING btree ("version_views");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "posts_views_idx";
  DROP INDEX "_posts_v_version_version_views_idx";
  DROP INDEX "events_views_idx";
  DROP INDEX "_events_v_version_version_views_idx";
  ALTER TABLE "posts" DROP COLUMN "views";
  ALTER TABLE "_posts_v" DROP COLUMN "version_views";
  ALTER TABLE "events" DROP COLUMN "views";
  ALTER TABLE "_events_v" DROP COLUMN "version_views";`)
}
