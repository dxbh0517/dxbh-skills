# Checking that migrations match the schema

| Tool | Command | Needs a database? |
| --- | --- | --- |
| Prisma | `prisma migrate diff --from-migrations prisma/migrations --to-schema prisma/schema.prisma --exit-code` (flag names vary by version: older `--to-schema-datamodel`) | yes: a **shadow database** it wipes each run; set `SHADOW_DATABASE_URL` to a throwaway local DB |
| Drizzle | `drizzle-kit check` (consistency) and `drizzle-kit generate` producing no new file | no |
| Alembic | `alembic check` | yes (a scratch DB at head) |
| Django | `python manage.py makemigrations --check --dry-run` | no |
| Rails | `bin/rails db:migrate` then `git diff --exit-code db/schema.rb` | yes |
| Atlas | `atlas migrate validate` / `atlas migrate diff --to file://schema.hcl` | dev database URL |
| Supabase | `supabase db diff` producing no output | local stack |
| sqlx (Rust) | `cargo sqlx prepare --check` | yes for prepare |

Rules:
- The shadow/scratch database is always local and disposable, never a hosted
  or shared one. Derive it from the local `DATABASE_URL` and refuse otherwise.
- If the check needs a database, run it in pre-push; in CI only when a service
  container is cheap enough.
- Stop using "push" style commands (`prisma db push`, `drizzle-kit push`) on any
  database with data you care about; generate reviewed migrations instead.
