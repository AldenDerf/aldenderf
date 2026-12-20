# Hi, I'm Alden! 👋

### Full-Stack Developer | AI-Assisted Software Engineering

I'm **Alden Derf Fabro**, a Filipino developer and IT professional from **Batanes, Philippines**.

I build practical web applications that solve real-world problems. My background spans IT support, application support, hospital information systems, and teaching Information Technology students.

I'm passionate about **full-stack development, software engineering, and AI-augmented development workflows**. I use modern AI coding assistants to accelerate development while continuously improving my understanding of architecture, code quality, testing, and security.

🌐 **Portfolio:** [aldenderf.com](https://aldenderf.com)  
📍 **Based in:** Batanes, Philippines  
💼 **Open to:** Remote Full-Stack Developer / Software Engineer opportunities

---

## 🛠️ Tech Stack

**Languages:** TypeScript, JavaScript, PHP, SQL

**Frontend:** React, Next.js, Tailwind CSS, HTML, CSS

**Backend:** Node.js, Express.js, Laravel, REST APIs

**Databases:** PostgreSQL, Supabase, Microsoft SQL Server, MySQL, MongoDB

**Tools:** Git, GitHub, Prisma, Postman, pnpm, Vercel

---

## 🤖 AI-Assisted Engineering

I integrate AI into my software development workflow, from planning and implementation to debugging, refactoring, documentation, and testing.

**AI Tools I Use:**

- **OpenAI Codex** — Coding, refactoring, repository exploration, and implementation workflows
- **ChatGPT** — Technical planning, architecture discussions, debugging, and learning
- **Google Gemini** — Code generation, technical research, and problem-solving
- **Antigravity** — AI-powered development and agentic coding workflows

I'm actively exploring **agentic software engineering, vibe engineering, prompt engineering, and context engineering**.

My approach is simple:

**AI accelerates development. Engineering judgment, understanding, and verification remain essential.**

---

## 🚀 Featured Projects

### 🏐 Mahatao Volleyball Association (MVA)

A full-stack volleyball tournament management platform developed for community sports operations in Mahatao, Batanes.

**Features:**
- Tournament and division management
- Team registration and player roster management
- Registration payment tracking
- Administrative authentication and authorization
- Audit logging and protected management operations

**Stack:** Next.js, React, TypeScript, Prisma, Supabase PostgreSQL, Tailwind CSS

🔗 [View Repository](https://github.com/AldenDerf/mva)

### 📚 Learn — IT Courseware Platform

A documentation-based learning platform featuring structured programming lessons, guided coding tutorials, and laboratory activities for IT students.

**Features:**
- Subject and chapter navigation
- Beginner-friendly programming tutorials
- Syntax-highlighted code examples
- Integrated practical activities and submission checklists

**Stack:** Next.js, Nextra, TypeScript, React

🔗 [View Repository](https://github.com/AldenDerf/learn)

### 🏥 Hospital Web Systems

Experience working on internal hospital web applications involving administrative workflows, database integration, and access management.

**Stack:** Laravel, PHP, React, Inertia.js, Microsoft SQL Server

*Private institutional project — source code and sensitive information are not publicly available.*

---

## 🌱 Currently Learning

- Software architecture and system design
- Automated testing and code quality
- Docker and CI/CD
- Cloud deployment
- Advanced TypeScript and backend development
- Agentic coding and AI-assisted engineering workflows

---

## 🎯 Career Direction

I'm working toward a full-time career in software engineering, with a focus on building maintainable, secure, and scalable applications.

I'm particularly interested in **remote full-stack development opportunities**, contributing to real products, and collaborating with engineering teams.

---

## 📫 Connect With Me

**Portfolio:** [aldenderf.com](https://aldenderf.com)  
**GitHub:** [github.com/AldenDerf](https://github.com/AldenDerf)

---

*Building practical solutions, learning continuously, and making AI a useful part of the engineering process.*

---

## Local Development

Install dependencies and run the development server:

```powershell
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

### Check the development Neon connection

Put the development branch's connection string in an ignored `.env` file as
`DATABASE_URL`, then run:

```powershell
pnpm db:check
```

The command loads `.env` and `.env.local` (shell variables take precedence),
checks DNS, and runs only `SELECT 1` over SSL. It does not create tables or change
data. `[PASS] Connected to Neon` confirms successful authentication and a query;
it does not mean the portfolio application already uses the database.

Use a Prisma-compatible Node.js release (20.19+, 22.12+, or 24+; this foundation
was verified with Node 24.18.0 and pnpm 11.25.0) and the PostgreSQL command-line client (`psql`). On Windows,
the script finds clients installed under `C:\Program Files\PostgreSQL` automatically;
a local database server is not required. For a custom installation, set
`PORTFOLIO_PSQL` to the full executable path. Credentials are never printed.
If `[FAIL]` appears, follow the DNS/network/authentication guidance in the terminal.

### Prisma foundation (Card 02, development only)

Scope: [Portfolio Card 02](https://trello.com/c/wb5KSjXM). Prisma CLI, client and
Neon adapter are pinned together at 7.10.1. See the
[Prisma 7 requirements](https://www.prisma.io/docs/orm/v7/reference/system-requirements)
and [Neon connection guidance](https://neon.com/docs/guides/prisma).

Copy `.env.example` to `.env.local` and replace the placeholders with connections
from the **same isolated Neon development project, branch and database**:

- `DATABASE_URL`: pooled runtime connection (`-pooler` hostname), with SSL.
- `DIRECT_URL`: direct CLI connection, with SSL. There is no fallback to the runtime URL.

Keep real environment files ignored and credentials server-side. Do not use production
connections locally. The development project/branch/database mapping was verified
in Neon for the initial migration and recorded in
[the development migration notes](prisma/DEVELOPMENT-MIGRATION.md). Recheck both endpoints
against Neon before any future approved migration. A hostname check or passing
`db:check` cannot prove branch identity.

The Prisma CLI uses `@next/env` in development mode, matching `next dev` precedence:
shell variables > `.env.development.local` > `.env.local` > `.env.development` > `.env`.
Use `.env.local` (or `.env`) for database variables so the existing `db:check`, which
loads only those two files, selects the same connection. Avoid conflicting variables
in development-specific files. The app continues to use Next.js environment loading.

These commands operate on local schema/generated files and need no credentials or
database connection:

```powershell
pnpm db:validate
pnpm db:generate
pnpm lint
pnpm build
```

`dev` and `build` regenerate the ignored `generated/prisma` client before Next.js
runs, so fresh checkouts work without committing generated code. Prisma configuration
permits a missing `DIRECT_URL` for offline work; commands that connect fail without it.
The reviewed initial Project migration was applied to verified Neon development
on December 15, 2026; see
[development migration status and target verification](prisma/DEVELOPMENT-MIGRATION.md).
Migration status, schema parity, and read-only Prisma queries passed. The migration
left the `Project` table empty and the app still reads portfolio data from JSON.

**First model: `Project`.** It directly maps the three existing project
objects in `data/portfolio-store.json` and the `Project` interface in
`data/portfolio.ts`: existing string IDs can be preserved, nullable fields represent
optional values, and PostgreSQL string arrays retain stack, deployment and highlight
order. Future imports must assign a unique slug, preserve document order in
`sortOrder`, and explicitly decide publication state. New rows default to `DRAFT`;
`publicationStatus` is separate from the existing descriptive project `status`.
Timestamps support later editing and ordering is indexed with publication state.

This narrows the older roadmap's blog-first `Post` proposal to existing portfolio
content. Profile/settings, experience, skills, channels, separate badges/certificates,
media references and blog posts remain future schema design work. A publication
field alone does not implement draft previews or revision history.

`lib/prisma.ts` exposes a lazy `getPrisma()` with a `server-only` boundary, Neon
adapter and development hot-reload singleton. It rejects calls outside development
and checks the runtime URL shape without printing it. That guard does not identify
the Neon branch. It is deliberately not imported by application routes: the current
JSON service, portfolio API, admin login and public rendering retain their data flow.
Database-backed admin writes must wait for Card 03 authorization and input-validation
checks. Card 02 remains in progress until separately scoped migrations, imports and
environment verification are complete.

### Preview the Project import offline

```powershell
pnpm db:import:plan
pnpm db:import:projects
pnpm db:import:plan --dry-run --input path/to/portfolio.json
pnpm test:import
```

Both commands default to reading `data/portfolio-store.json` and printing a
deterministic JSON plan to stdout. This path reads project data locally, with
database collision checking deferred to apply. Use `db:import:plan` for an
offline-only command that rejects `--apply`. The pinned `tsx` development runner
executes the typed CLI on the Node versions supported by this repository.

| Source | Planned Project value |
| --- | --- |
| `id` | Required string, trimmed and preserved as the row identity |
| `id` → `slug` | Unicode NFKD normalization, remove combining marks, lowercase ASCII, replace punctuation/spacing with hyphens, trim outer hyphens |
| `title`, `description` | Required nonempty trimmed strings |
| `context`, `status`, `problem`, `solution` | Trim strings; omitted, null, or blank values become `null` |
| `techStack`, `highlights` | Required string arrays; trim entries and preserve order; empty arrays allowed |
| `deployment` | Same array validation; omitted value becomes `[]` |
| `liveUrl`, `githubUrl` | Nullable trimmed HTTP(S) URLs, with embedded credentials rejected |
| `featured` | Preserve a boolean; omitted value becomes `false` |
| Array position → `sortOrder` | Zero-based source position |
| `publicationStatus` | Always `DRAFT`; business `status` remains separate |
| `createdAt`, `updatedAt` | Omitted from the plan; a future approved writer would let Prisma supply them |

The current IDs and planned slugs are `mva-2026`, `bghweb`, and `learn`, in that
order. Slugs use IDs so editing titles does not change URLs. IDs that normalize to
an empty slug are invalid. Duplicate trimmed IDs and normalized slugs are reported
with source indices; no suffixes or replacement IDs are generated automatically.
Malformed field types and unmapped project keys are also errors. All mapped text
fields and array entries reject NUL and unpaired Unicode surrogates that cannot
be represented in PostgreSQL UTF-8 text; valid Unicode including emoji is allowed.
Non-project root sections are ignored.

`ready: true` means the source projects passed offline validation; an empty project
array is a valid no-op. When any issue exists, `ready` is false and the entire plan
is blocked, even though individually valid candidate rows are included for review.
Exit codes: 0 for a valid plan, 1 for validation/collision issues, 2 for invalid CLI
arguments, unreadable input or malformed JSON. Identical input produces identical
output; no current timestamps or random IDs are generated.

`databaseCollisions: "not-checked-offline"` records that the preview checked only
source records. A previous database check does not reserve an ID or slug.

### Apply the import to Neon development

After separate approval for a live import, use `pnpm db:import:projects --apply`
with Node.js 24 or another supported Node version with a built-in `WebSocket`.
Apply accepts only `--apply` by itself and reads the repository source JSON.
Regenerate Prisma Client first with `pnpm db:generate` if needed.

Set `DIRECT_URL` and `NEON_API_KEY` in an ignored development environment file or
the shell. Use the SSL-enabled direct URL for the development compute and a Neon API
key with access to read that project's metadata. The CLI checks the authorized
host and database name, then gets the branch, compute and database from the
authenticated Neon management API. The three responses must agree with the
development mapping recorded in the repository. Missing credentials, unexpected
connection options, nonmatching metadata and API errors stop before a database
client is created. [Development target mapping](prisma/DEVELOPMENT-MIGRATION.md)

Within one serializable transaction, apply checks existing rows by both ID and
slug before inserting. A matching ID and slug with every mapped field identical
is reported in `unchanged`. An ID or slug collision or any different mapped value
rejects the entire transaction. The batch inserts only missing rows, with unique
constraints protecting against races and Prisma managing timestamps.

The in-memory empty-table test reports `created: ["mva-2026", "bghweb", "learn"]`
and `unchanged: []`. Repeating the same import reports `created: []` and all three
IDs in `unchanged`. Both results list `aldenderf-portfolio/development/neondb` as
the target. If a connection or commit error leaves the outcome uncertain, check
the development rows before retrying. The live apply and service integration
still need verification during the separately approved import.

### Admin Studio owner-only Google sign-in (Card 03, local setup)

Admin Studio (`/admin`) and portfolio saves (`POST /api/portfolio`) require a
verified Google sign-in matching the server-only `ADMIN_GOOGLE_SUB` owner ID.
If `ADMIN_GOOGLE_SUB` is missing or blank, Admin Studio and save requests remain
blocked (fail closed). Only basic sign-in scopes (`openid email profile`) are
requested—never Gmail, Drive, or other sensitive scopes.

1. In Google Cloud Console, open **Google Auth Platform** for a local project:
   - Set **Audience** to **External** in **Testing** mode and add your owner
     Google account under **Test users** (optionally add a second Google account
     to test non-owner denial).
   - Keep **Data Access / Scopes** limited to basic sign-in scopes only
     (`openid`, `userinfo.email`, `userinfo.profile`).
2. Under **Clients**, create a **Web application** OAuth 2.0 Client ID:
   - **Authorized JavaScript origins:** `http://localhost:3000`
   - **Authorized redirect URIs:** `http://localhost:3000/api/auth/callback/google`
3. Copy the Auth.js placeholders from `.env.example` into your ignored `.env.local`
   and fill them locally (never commit or share real values):
   - `AUTH_SECRET` — generate locally with
     `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`
   - `AUTH_GOOGLE_ID` — Web OAuth Client ID
   - `AUTH_GOOGLE_SECRET` — Web OAuth Client Secret
   - `ADMIN_GOOGLE_SUB` — your Google account's immutable numeric `sub` ID
     (obtainable from Google OAuth 2.0 Playground using only the `openid` scope
     and inspecting the decoded ID token's `sub` claim).
4. Run automated authorization and save-validation tests (uses a temporary
   fixture file and never modifies `data/portfolio-store.json`):

```powershell
pnpm test:auth
```
