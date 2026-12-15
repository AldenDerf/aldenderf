# Initial Project migration: development only

Status on December 15, 2026: **applied and verified on Neon development**, following
direct owner approval. No seed or import was run.

## Verified target

Verified independently in the authenticated Neon Console:

| Item | Development target |
| --- | --- |
| Project | `aldenderf-portfolio` |
| Project ID | `sweet-resonance-41786359` |
| Branch | `development` |
| Branch ID | `br-fragrant-butterfly-bidggar7` |
| Endpoint ID | `ep-aged-butterfly-bicy9dup` |
| Database | `neondb` |

The dashboard's default branch is a separate `main` branch. Both configured
connections were compared to the development branch's endpoint and database:
the pooled `DATABASE_URL` and direct `DIRECT_URL` matched. No connection strings
or credentials are recorded here. Environment files were not modified.

From the local Windows Codex session, DNS passed for both connections.
`pnpm db:check` passed SSL authentication and read-only `SELECT 1` through the
pooled connection. Before migration, direct psql authentication and catalog inspection passed in
a read-only transaction: no application tables, migration table or public enums
were present. This verifies the target at the time of inspection; recheck its
identity and state before applying SQL in a later session.

## Reviewed change

`migrations/20261215112000_init_project/migration.sql` was generated locally from
the current Prisma schema using `prisma migrate diff --from-empty --to-schema
prisma/schema.prisma --script`. The migration creates the public schema if absent,
the `PublicationStatus` enum, the `Project` table with its primary key, a unique
slug index, and a publication/order index. It contains no destructive statements,
data import or seed. The read-only live database-to-schema diff matched these
objects (the existing public schema needs no creation).

New projects default to `DRAFT`; the existing project `status` remains a separate
descriptive field. IDs and `updatedAt` are supplied by Prisma Client; the migration
does not populate any rows. The current JSON-backed application remains unchanged.

## Application and verification

The owner explicitly approved applying the reviewed migration to development.
Before application, both connections
were rechecked against the dashboard-verified endpoint/database, direct read-only
catalog inspection reconfirmed no application tables or public enums, and the
unchanged SQL was compared with fresh Prisma-generated SQL. Exactly one migration
was present locally.

Applied `20261215112000_init_project` through the installed Prisma CLI's
`migrate deploy` command, equivalent to `pnpm exec prisma migrate deploy`, using
the verified development `DIRECT_URL`. The command exited 0 and recorded the
migration normally; no reset or manual migration resolution was used. This command
targets the configured database despite its name; no production operation occurred.

Post-application checks:

```powershell
pnpm exec prisma migrate status
pnpm exec prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --exit-code
```

Both commands passed with exit 0: migration status is up to date and the schema
diff reports no difference. A direct read-only transaction confirmed:

- Exactly `Project` and `_prisma_migrations` tables in public.
- Zero Project rows.
- One finished migration with the expected name, one applied step, no rollback,
  and SHA-256 checksum matching the reviewed local SQL bytes.

The existing server-only `getPrisma()` client successfully executed `project.count()`
and a published-project query through its pooled Neon adapter, returning 0 and `[]`.
The standalone read harness mapped `server-only` to its empty server entry to
support the TypeScript loader; application code and routes were not modified.

Also passed: pooled `pnpm db:check`, Prisma validation/generation, lint, production
build (including TypeScript), and read-only homepage, JSON-backed portfolio API and
login-page response checks through `pnpm dev --port 3108`. The temporary server was
stopped. Interactive login and CRUD were not tested. No seed, import, data-source
switch or login change was performed. Keep credentials and connection diagnostics
redacted when collecting command output. Future migrations require fresh target/state
verification and authorization; never reset a database to resolve unexpected state.

Before application, `migrate status` returned exit 1 with this migration pending.
The read-only database-to-schema SQL diff proposed only the expected enum, table
and indexes. Application and verification are complete; Card 02 remains in progress
for separately scoped imports, additional models and environment work.
