# Project Roadmap & Progress Ledger

This document tracks the features, progress, and upcoming tasks of the **aldenderf** portfolio project. It serves as a persistent guide for coding agents (like Gemini and Antigravity) across all your devices.

---

## 🚀 Current Project Status
- **Last Updated**: December 20, 2026
- **Current Phase**: Phase 2: Card 03 owner-only Google sign-in implemented locally (awaiting live Google OAuth sign-in verification)

---

## 📋 Feature Checklist

### TASK 1: INITIALIZATION & THEME CONFIGURATION
- [x] Use the terminal to initialize a new Next.js project if one doesn't exist, using TypeScript, Tailwind CSS, and the App Router.
- [x] Install `next-themes` and `lucide-react`.
- [x] Configure class-based dark mode (`darkMode: 'class'`) using a clean Zinc palette (handled via `@custom-variant dark` in globals.css for Tailwind v4).
- [x] Create a global layout file, a `ThemeProvider` component to eliminate layout flashes, and a minimalist Header component containing a functional Sun/Moon light/dark mode toggle.

### TASK 2: DATABASE ARCHITECTURE (PRISMA & NEON)
- [x] Add `pnpm db:check` for a read-only Neon connection test using `.env` / `.env.local`, automatic local psql discovery, and credential-safe diagnostics.
- [x] Confirm pooled `pnpm db:check` / development `SELECT 1` and direct read-only authentication from the local Windows Codex session before migrations (December 15, 2026).
- [x] Install matching Prisma CLI/client/Neon adapter versions compatible with the current Next.js, pnpm and Node setup.
- [x] Define `prisma/schema.prisma` starting with `Project`, matching current portfolio fields plus slug, ordering, draft/publication state and timestamps; validate and generate locally without connecting.
- [x] Add a lazy, server-only development client at `lib/prisma.ts` (this repository uses root-level `lib`, not `src/lib`).
- [x] Add placeholder-only `.env.example`, consistent Next.js development environment loading and pooled runtime/direct CLI setup documentation.
- [x] Verify the isolated Neon development project/branch/database identity in the authenticated dashboard and compare both configured endpoints (December 15, 2026; recheck before later application).
- [x] Prepare and review additive initial Project migration SQL and inspect the existing development schema read-only; see `prisma/DEVELOPMENT-MIGRATION.md`.
- [x] Obtain direct owner approval and apply/test the initial Project migration on the verified development branch; migration status, checksum, schema parity and read-only Prisma queries passed (December 15, 2026).
- [x] Add and test an offline-only Project import planner with deterministic mapping, source validation and ID/slug collision reporting; no database access or write mode.
- [x] Implement the repeatable development Project importer and verify target checks, no-ops and rollback with mocked metadata and in-memory transactions.
- [x] Import the three DRAFT projects into verified Neon development, verify the persisted rows, and confirm a repeat import is a no-op.
- [ ] Design remaining portfolio models and the future blog `Post` model (id, title, slug, rich-text content, description, category, optional cover image, publication state and timestamps).
- [ ] Complete the remaining Card 02 production/preview environment setup and parity checks as separately approved work.

### TASK 3: USER-FACING PORTFOLIO & BLOG FRONTEND
- [x] **Home / Hero View:** Create a sleek, modern developer hero layout with status badge, headline, subtitle, CTAs, and social links.
- [x] **Projects View:** Design a clean, minimal 2-column/card grid layout highlighting 3 flagship projects with subtle borders, tech tags, technical highlights, and live/GitHub action links.
- [x] **Experience & Background Timeline:** Build a vertical timeline covering Administrative Assistant (Procurement), Computer Programmer (Laravel), Full-Stack Specialization, and Part-Time IT Instructor.
- [x] **Technical Skills:** Organize technical capabilities into 4 distinct badge grids (Frontend, Backend & APIs, Databases & Tools, Concepts).
- [x] **Contact Section & Footer:** Add interactive contact form with clipboard email copy feature, mailto prefill, direct channel cards, and minimal footer with top scroll navigation.
- [x] **Modular Data & Resume:** Store portfolio data in `@/data/portfolio.ts` and add sample `public/resume.pdf` for direct download link.
- [ ] **Blog Feed View:** Build a clean list that queries the database via Prisma to render published posts ordered by date (`Date — Title`) with a subtle category badge.
- [ ] **Dynamic Post Page (`app/blog/[slug]/page.tsx`):**
  - Implement fetching the post data by slug.
  - Layout a crisp, wide featured cover image using `next/image` right below the header.
  - Wrap the content body inside a container using `@tailwindcss/typography` (`prose prose-zinc dark:prose-invert max-w-none`) so the raw rich-text HTML displays beautifully.

### TASK 4: DASHBOARD SECURITY (OWNER-ONLY GOOGLE OAUTH VIA AUTH.JS)
- [x] Install `next-auth@5.0.0-beta.32` and configure Google OAuth (`auth.ts`, `app/api/auth/[...nextauth]/route.ts`) with basic sign-in scopes only (`openid email profile`) and fail-closed `ADMIN_GOOGLE_SUB` verification.
- [x] Build server-only owner authorization (`lib/admin-auth.ts`, `lib/admin-auth-policy.ts`) and strict portfolio save payload validation (`lib/portfolio-validation.ts`) enforced on `POST /api/portfolio` and `/admin`.
- [x] Replace the legacy PIN/WebAuthn login and `/api/admin/auth/*` routes with a server-gated Admin Studio and `/admin/login` Sign in with Google flow, plus `.env.example` placeholders and local setup docs.
- [ ] Verify live owner Google sign-in, save, non-owner Google denial, and logout locally with your Google Cloud OAuth credentials and `ADMIN_GOOGLE_SUB`.

### TASK 5: NOTION-STYLE VISUAL EDITING CANVAS (TIPTAP)
- [ ] Install `@tiptap/react`, `@tiptap/starter-kit`, `@tiptap/extension-image`, and `@tiptap/extension-link`.
- [ ] Create a `RichTextEditor.tsx` component. Apply Tailwind typography styling directly inside the active editing canvas so my writing workspace looks identical to the final public blog page.
- [ ] Build an elegant formatting toolbar (or a Medium-style floating bubble menu) supporting Bold, Italic, Code Blocks, Headings, and an Image URL insert.

### TASK 6: MANAGEMENT WORKSPACE & DATA MUTATIONS
- [x] **Main Admin Page (`/admin`):** Built clean, high-performance dashboard layout with overview statistics, live sync status, tab switching, and toast alerts.
- [x] **About Section Manager:** Built form editor for editing bio paragraphs, headline, subtitle, availability badge, status, email, GitHub/LinkedIn links, resume URL, and avatars.
- [x] **Featured Engineering (Projects) Manager:** Built full CRUD (Add, Edit, Delete, Toggle Featured) for flagship engineering projects with tech stack and highlight bullet managers.
- [x] **Experience Timeline Manager:** Built full CRUD (Add, Edit, Delete) for career path timeline entries, roles, companies, locations, periods, descriptions, highlights, and skill tags.
- [x] **Skills Manager:** Built full CRUD (Add, Edit, Delete) for skill categories and individual skill tags.
- [x] **Social & Contact Channels Manager:** Built full CRUD (Add, Edit, Delete, Enable/Disable) for custom channels (GitHub, LinkedIn, Email, Twitter/X, YouTube, Telegram, Discord, custom links) with dynamic icons.
- [x] **Real-Time Data Persistence:** Implemented JSON file store (`data/portfolio-store.json`), service layer (`lib/portfolio-service.ts`), and API route (`app/api/portfolio/route.ts`).

### TASK 8: WEBAUTHN BIOMETRIC (FINGERPRINT / PASSKEY) AUTHENTICATION
- [x] **WebAuthn Passkey Engine**: Built [`lib/webauthn-service.ts`](file:///c:/nextjs-projects/ts/portfolio/aldenderf/lib/webauthn-service.ts) handling dynamic `rp.id` resolution for production hostnames (`localhost` & production custom domains), base64url challenge generation, credential key storage, and HTTP-only session cookie management.
- [x] **Biometric API Routes**: Built WebAuthn registration ([`app/api/admin/auth/register/route.ts`](file:///c:/nextjs-projects/ts/portfolio/aldenderf/app/api/admin/auth/register/route.ts)), authentication ([`app/api/admin/auth/authenticate/route.ts`](file:///c:/nextjs-projects/ts/portfolio/aldenderf/app/api/admin/auth/authenticate/route.ts)), and session management ([`app/api/admin/auth/session/route.ts`](file:///c:/nextjs-projects/ts/portfolio/aldenderf/app/api/admin/auth/session/route.ts)).
- [x] **Fingerprint Lock Overlay**: Created [`components/admin/fingerprint-lock.tsx`](file:///c:/nextjs-projects/ts/portfolio/aldenderf/components/admin/fingerprint-lock.tsx) with native OS biometric prompt invocation (`navigator.credentials.get`), device enrollment (`navigator.credentials.create`), master PIN fallback, and animated scanner UI.
- [x] **Admin Studio Route Protection**: Updated [`app/admin/page.tsx`](file:///c:/nextjs-projects/ts/portfolio/aldenderf/app/admin/page.tsx) and [`app/admin/login/page.tsx`](file:///c:/nextjs-projects/ts/portfolio/aldenderf/app/admin/login/page.tsx) to enforce session security and include a top navigation Lock/Logout action.

---

## 📈 Change Log & Progress Ledger
All significant changes and feature updates vibe coded by the AI agent should be logged here:

- **2026-12-20** Added Neon snapshot storage for Vercel production and opt-in local development. Verified a development rollback and created the production table via SQL. Live save check pending.

- **2026-12-20 (Card 03: owner-only Google sign-in & save authorization — local implementation)**
  - Started `feat/admin-google-auth` from clean `main` (`2138937`).
  - Installed pinned `next-auth@5.0.0-beta.32` and configured Google OAuth (`auth.ts`, `app/api/auth/[...nextauth]/route.ts`) requesting only basic sign-in scopes (`openid email profile`), rejecting non-owners at sign-in via verified Google `sub` (`ADMIN_GOOGLE_SUB`), and failing closed when `ADMIN_GOOGLE_SUB` is missing.
  - Added server-only owner authorization (`lib/admin-auth.ts`, `lib/admin-auth-policy.ts`) and strict payload validation (`lib/portfolio-validation.ts`, `lib/portfolio-api.ts`) enforced on `POST /api/portfolio` and server-rendered `/admin`.
  - Retired the legacy PIN/WebAuthn service, `/api/admin/auth/*` routes, `FingerprintLock`, and `SecuritySettings`.
  - Added placeholder-only Auth.js/Google variables to `.env.example`, private local Google Cloud setup instructions in `README.md`, and fixture-backed automated authorization tests (`pnpm test:auth`).
  - Fixed stale homepage rendering after Admin Studio saves by removing the per-bundle in-memory `memoryCache` from `lib/portfolio-service.ts` and calling `revalidatePath("/")` / `revalidatePath("/admin")` on successful saves in `app/api/portfolio/route.ts`.
  - Verified: `pnpm test:auth` (11/11), `pnpm test:import` (18/18), `pnpm run lint` (0 errors), `pnpm exec tsc --noEmit` (0 errors), `pnpm run build` (Turbopack succeeded), and live HTTP checks confirming fail-closed `/admin` redirect, `/admin/login` lock state, forged-cookie `POST /api/portfolio` `403` denial, `404` on retired `/api/admin/auth/session`, and immediate homepage refresh after disk updates without restarting the server.
  - Live local Google sign-in confirmed working by owner; remaining manual checks (non-owner Google denial, logout) stay open until confirmed. Neon and deployment were not touched; no commit or push performed.

- **2026-12-20 (Card 02: development Project import verified)**
  - Verified `aldenderf-portfolio/development/neondb` through the Neon management API. A read-only precheck found zero ID or slug collisions.
  - Imported `mva-2026`, `bghweb`, and `learn` as `DRAFT` with sort orders 0, 1, and 2. Read-only verification confirmed the persisted IDs, slugs, status, order, and every mapped field matched the source.
  - Repeated the guarded import. It created 0 rows and reported all 3 unchanged. The final read-only check confirmed the same rows and values.

- **2026-12-17 (Card 02: development Project importer prepared)**:
  - Started `codex/portfolio-project-import` from clean main `bbe3260`, matching `origin/main`. The earlier read-only development collision check found no matches for the three candidate IDs or slugs.
  - Added `pnpm db:import:projects` with the existing offline planner as the default and an explicit apply mode for the repository JSON. Apply requires a live management API match for the authorized Neon development branch, direct compute and database before opening the connection.
  - Apply checks both unique keys in a serializable transaction, skips identical mapped rows, and rejects collisions or differences before batch insertion. Insert errors or an unexpected inserted count reject the transaction.
  - The actual offline CLI planned `mva-2026`, `bghweb` and `learn` in order as DRAFT. All 17 tests, lint and production build passed. Apply tests used mocked management metadata and in-memory transactions to cover repeated application, conflicts, rollback, invalid source and wrong targets.
  - Review added a CLI startup test using the `tsx` launcher with blocked networking and a mocked metadata rejection. All 18 tests, lint, local TypeScript checking and the offline dry run passed.
  - Live management API and database apply verification were pending when the importer was prepared.

- **2026-12-15 (Card 02: offline Project import planning)**:
  - Created `codex/portfolio-project-import-plan` from clean main `0af1b85`, matching freshly fetched `origin/main`.
  - Added `pnpm db:import:plan`, a typed CLI with a pure deterministic planner and no database access or write mode. Preserves trimmed IDs, derives normalized slugs from IDs, retains array order, assigns source positions and defaults every candidate to DRAFT.
  - Reports invalid records, unmapped fields, duplicate IDs and normalized-slug collisions; rejects credential-bearing/non-HTTP(S) URLs and all write flags. Existing database collisions are explicitly unchecked offline.
  - Review found and fixed acceptance of escaped NUL/unpaired Unicode surrogates across mapped text fields and arrays; valid Unicode remains supported. A regression test reproduced the issue before the fix.
  - After the review fix, the actual CLI still planned `mva-2026`, `bghweb` and `learn` in positions 0–2 as DRAFT with no issues. All 9 tests, lint, and production build with TypeScript/client generation passed.
  - Added the pinned `tsx` development runner, its esbuild dependency-script allowlist, mapping/defaults documentation and exit-code guidance. Reviewed the diff; app data, schema/migrations, login and JSON-backed flow are unchanged.
  - No database connections/writes, import/seed, production operation, staging, commit or push. The database writer/import remains separately authorized future work; database collision handling and writes were not tested.

- **2026-12-15 (Card 02: approved development Project migration applied)**:
  - Created `feat/portfolio-project-migration` from clean local main `cd8bc06`, matching freshly fetched `origin/main`; preserved the old branch and left main unchanged.
  - Received direct owner approval, reconfirmed both connections against the dashboard-verified development endpoint/database, and rechecked the empty application-table/enum state and unchanged additive SQL.
  - Applied only `20261215112000_init_project` using Prisma Migrate against Neon `development` / `neondb`. Migration status is up to date; live database-to-schema diff reports no difference (both exit 0).
  - Read-only verification confirmed exactly `Project` and `_prisma_migrations` tables, zero Project rows, and one finished migration with matching SHA-256 SQL checksum, one applied step and no rollback. Existing `getPrisma()` Neon adapter reads returned count 0 and an empty published-project result.
  - Passed pooled `pnpm db:check`, Prisma validation/client generation, lint, production build with TypeScript, and read-only homepage/projects API/login response checks through `pnpm dev --port 3108`. Interactive authentication and CRUD were not exercised. Temporary server stopped after verification.
  - Updated migration notes, README and schema commentary to reflect the applied development state. No seed/import, JSON data-flow or login changes, production operation, staging, commit or push. Card 02 remains in progress for separately scoped imports, other models and environment work.

- **2026-12-12 (Card 02: development Prisma foundation)**:
  - Pinned Prisma CLI/client/Neon adapter 7.10.1, added explicit pnpm dependency-script permissions, offline validation/generation scripts and generated-client setup for development/build.
  - Proposed `Project` first because it maps the three existing JSON projects; kept the older blog `Post` proposal as future work. Added draft defaults, ordering, slugs and timestamps without creating tables.
  - Added a lazy server-only client restricted to development, placeholder-only environment example and Next.js development loading documentation. Existing JSON data flow, APIs and admin login are unchanged.
  - Passed Prisma validation and generation, including checks without database variables/environment files; passed lint and production build with TypeScript checking on Node 24.18.0 / pnpm 11.25.0.
  - Passed placeholder-only client guard/singleton checks and read-only HTTP checks for the built homepage, existing JSON projects API and login page response. Interactive login/CRUD and Neon connectivity/branch identity were not tested.
  - No migration, seed, import, production settings change or database connection performed. Card 02 remains in progress; database-backed admin writes await Card 03 security checks.

- **2026-12-11 (Database connection diagnostics)**:
  - Added `pnpm db:check`, loading development environment files and running only `SELECT 1` over SSL through the installed PostgreSQL client.
  - Added credential-safe DNS, network, authentication, SSL and timeout diagnostics; no new dependencies or database mutations.
  - Development and production will both use isolated Neon environments. Prisma and application data integration remain pending; a passing connection check does not complete database setup.

- **2026-10-03 (Phase 5)**:
  - [x] Add a Deployment & Infrastructure skills category with confirmed managed and on-premise environments.
  - [x] Add optional deployment lists for MVA and BGHWeb, with distinct badges on project cards and editable strings in the admin Projects Manager.
  - [x] Leave Learn deployment unspecified pending confirmation and keep public infrastructure details broad.

- **2026-10-03 (Phase 4)**:
  - [x] Add canonical identity, natural visible identity copy, ProfilePage/Person structured data, and complete root social/search metadata.
  - [x] Add a public homepage sitemap and robots rules that exclude admin surfaces; mark admin pages noindex.
  - [x] Verify heading structure and keep the existing favicon configuration.

- **2026-10-03 (Phase 3)**:
  - [x] Add concise AI-assisted engineering copy and a compact, labeled workflow row to the hero.
  - [x] Use reusable labeled technology badges in Skills and project stacks, with brand icons where available and generic fallbacks.
  - [x] Separate AI-assisted tools from software technologies in the Skills data while preserving string-based admin editing.

- **2026-10-03**:
  - [x] Present MVA, BGHWeb, and Learn with context, status, problem, solution, technical highlights, and stack in compact responsive cards.
  - [x] Extend Project and admin editing with optional context, status, problem, and solution fields.
  - [x] Correct LinkedIn links, hide sample resume actions, and remove the unused security settings import.

- **2026-08-25**:
  - Replicated exact Bryl Lim portfolio Hero layout: featured large square portrait image on the left (`ProfileAvatar`), large bold monospace title for **Alden Derf**, clean pitch paragraphs, and minimalist inline monospace social links (`github ↗`, `linkedin ↗`, `email ↗`, `resume ↗`).
  - Redesigned Hero & About Profile section layout: highlighted **Alden Derf** name with vibrant gradient typography as primary focal title, refined headline font scaling, and aligned profile avatar to side-by-side header row.
  - Added Security & Passcode settings tab in Portfolio Admin Studio (`/admin`) for Master PIN management and biometric scanner enrollment.
  - Implemented PIN update API route at [`app/api/admin/auth/pin/route.ts`](file:///c:/nextjs-projects/ts/portfolio/aldenderf/app/api/admin/auth/pin/route.ts) with current PIN verification and session authentication checks.
  - Created [`SecuritySettings`](file:///c:/nextjs-projects/ts/portfolio/aldenderf/components/admin/security-settings.tsx) component allowing Master PIN updates and direct WebAuthn passkey enrollment.
  - Added Master PIN authorization step in [`FingerprintLock`](file:///c:/nextjs-projects/ts/portfolio/aldenderf/components/admin/fingerprint-lock.tsx) for registering additional biometric credentials when active credentials exist.

- **2026-08-23**:
  - Integrated WebAuthn Passkeys / Biometric Fingerprint lock for `/admin` studio, featuring Windows Hello, Touch ID, Android biometrics, and dynamic production domain (`rp.id`) resolution.
  - Built WebAuthn service layer ([`lib/webauthn-service.ts`](file:///c:/nextjs-projects/ts/portfolio/aldenderf/lib/webauthn-service.ts)) and API routes (`/api/admin/auth/register`, `/api/admin/auth/authenticate`, `/api/admin/auth/session`).
  - Created [`components/admin/fingerprint-lock.tsx`](file:///c:/nextjs-projects/ts/portfolio/aldenderf/components/admin/fingerprint-lock.tsx) biometric scanner overlay with Master PIN fallback option.
  - Created dedicated Login page at [`app/admin/login/page.tsx`](file:///c:/nextjs-projects/ts/portfolio/aldenderf/app/admin/login/page.tsx) and updated [`app/admin/page.tsx`](file:///c:/nextjs-projects/ts/portfolio/aldenderf/app/admin/page.tsx) with session verification & lock action.
  - Implemented Portfolio Admin Studio at [`/admin`](file:///c:/nextjs-projects/ts/portfolio/aldenderf/app/admin/page.tsx) allowing full dynamic management (Add, Edit, Delete) for About Profile, Featured Engineering Projects, Experience Timeline, Technical Skills, and Social/Contact Channels.
  - Built modular admin editor components: [`AboutEditor`](file:///c:/nextjs-projects/ts/portfolio/aldenderf/components/admin/about-editor.tsx), [`ProjectsManager`](file:///c:/nextjs-projects/ts/portfolio/aldenderf/components/admin/projects-manager.tsx), [`ExperienceManager`](file:///c:/nextjs-projects/ts/portfolio/aldenderf/components/admin/experience-manager.tsx), [`SkillsManager`](file:///c:/nextjs-projects/ts/portfolio/aldenderf/components/admin/skills-manager.tsx), and [`ChannelsManager`](file:///c:/nextjs-projects/ts/portfolio/aldenderf/components/admin/channels-manager.tsx).
  - Created JSON data store persistence layer at [`data/portfolio-store.json`](file:///c:/nextjs-projects/ts/portfolio/aldenderf/data/portfolio-store.json) backed by [`lib/portfolio-service.ts`](file:///c:/nextjs-projects/ts/portfolio/aldenderf/lib/portfolio-service.ts) and Next.js App Router API route at [`app/api/portfolio/route.ts`](file:///c:/nextjs-projects/ts/portfolio/aldenderf/app/api/portfolio/route.ts).
  - Updated user-facing components ([`Hero`](file:///c:/nextjs-projects/ts/portfolio/aldenderf/components/hero.tsx), [`Projects`](file:///c:/nextjs-projects/ts/portfolio/aldenderf/components/projects.tsx), [`Experience`](file:///c:/nextjs-projects/ts/portfolio/aldenderf/components/experience.tsx), [`Skills`](file:///c:/nextjs-projects/ts/portfolio/aldenderf/components/skills.tsx), [`Contact`](file:///c:/nextjs-projects/ts/portfolio/aldenderf/components/contact.tsx), [`Header`](file:///c:/nextjs-projects/ts/portfolio/aldenderf/components/header.tsx), [`Footer`](file:///c:/nextjs-projects/ts/portfolio/aldenderf/components/footer.tsx), and [`ProfileAvatar`](file:///c:/nextjs-projects/ts/portfolio/aldenderf/components/profile-avatar.tsx)) to render live portfolio state.
  - Added custom social channel icons (YouTube, Twitter/X, Telegram, Discord, etc.) in [`components/icons.tsx`](file:///c:/nextjs-projects/ts/portfolio/aldenderf/components/icons.tsx).
  - Built [`components/certifications.tsx`](file:///c:/nextjs-projects/ts/portfolio/aldenderf/components/certifications.tsx) section displaying verified credentials, issuer badges, issue date, credential IDs, skill tags, and direct verification links.
  - Added `Certification` interface and `certificationsData` model to [`data/portfolio.ts`](file:///c:/nextjs-projects/ts/portfolio/aldenderf/data/portfolio.ts).
  - Integrated Certifications section into main page assembly and navigation links in Header and Footer.
  - Repositioned profile avatar to the top of the Hero section in a mobile-first column layout.
  - Removed floating theme mode badge label from the avatar frame for a cleaner, minimalist aesthetic.
  - Added dual profile image feature with smooth light/dark mode cross-fade transition using `next-themes` and `Next.js Image`.
  - Created [`components/profile-avatar.tsx`](file:///c:/nextjs-projects/ts/portfolio/aldenderf/components/profile-avatar.tsx) with glassmorphism ring border, drop shadow, and hover elevation.
  - Linked `public/profile/what shirt with white background.png` for Light Mode and `public/profile/Black shirt with shades.png` for Dark Mode.
  - Implemented modern, minimal, high-performance developer portfolio website for Alden Derf.
  - Centralized portfolio data in `@/data/portfolio.ts` with full TypeScript interfaces for projects, experience timeline, skills, and profile metadata.
  - Built modular React components: `Hero`, `Projects`, `Experience`, `Skills`, `Contact`, `ThemeToggle`, `Header`, and `Footer`.
  - Configured class-based light/dark mode with `next-themes` and smooth CSS transitions.
  - Added smooth section scrolling, mobile drawer navigation, direct resume PDF download, interactive contact form with clipboard copy, and social links.


- **2026-06-21**:
  - Allowed `sharp` and `unrs-resolver` build scripts in `pnpm-workspace.yaml`.
  - Initialized local Git repository.
  - Created coding agent rule files (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, and `.gemini/` configurations).
  - Added `ROADMAP.md` for cross-device progress tracking.
  - Completed Task 1: Installed `next-themes` and `lucide-react`, configured Tailwind CSS v4 class-based dark mode, created `ThemeProvider` & layout header navigation with toggle button, and created typographic homepage.
  - Updated layout metadata and icons configuration to use `favicon.png` from the public folder, and removed the default `favicon.ico`.
  - Added TASK 7: Certifications Management to the roadmap as a future feature plan.
