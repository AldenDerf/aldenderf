# Project Guidelines for Coding Agents

Welcome to **aldenderf**, a modern Next.js website/portfolio project. This document serves as the guide for all AI coding agents working on this repository to maintain consistency, structure, and optimal performance.

---

## Tech Stack & Configuration

- **Framework**: Next.js 16 (using the App Router & Turbopack)
- **Runtime & Library**: React 19
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4 (using Vanilla CSS integration via PostCSS)
- **Package Manager**: `pnpm` (Workspace configured)

---

## Key Commands

Use the following commands to develop, test, and build the project:

- **Run Dev Server**: `pnpm run dev`
- **Build Production Bundle**: `pnpm run build`
- **Lint Code**: `pnpm run lint`
- **Install Dependencies**: `pnpm install`

---

## Coding Standards & Best Practices

### 1. Next.js App Router & Server Components
- **Server First**: All components in the `app` directory are React Server Components (RSC) by default. Keep them as Server Components whenever possible.
- **Client Components**: Use `"use client"` at the very top of files *only* when utilizing client-side features:
  - Interactivity, event listeners (`onClick`, `onChange`, etc.)
  - React Hooks (`useState`, `useEffect`, `useContext`, `useRef`, etc.)
  - Browser-only APIs (e.g., `window`, `document`)
- **Data Fetching**: Fetch data directly in server components using standard `async/await` where applicable.

### 2. Styling (Tailwind CSS v4)
- This project uses **Tailwind CSS v4**.
- Do not use Tailwind v3 configurations (`tailwind.config.js` is deprecated in v4). 
- Theme customization, custom utilities, and `@theme` directives are placed in the CSS entry point (e.g. `app/globals.css` or postcss configuration).
- Avoid creating custom style utilities unless absolutely necessary. Stick to Tailwind's core classes.

### 3. TypeScript
- Always write fully typed TypeScript. Avoid the `any` type.
- Declare interfaces or types for component props.
- Use Next.js built-in types (e.g., `Metadata` for page metadata, standard event types).

### 4. Import Aliases
- Use the import alias `@/*` to reference files inside the `src` / root folders relative to the configuration.
- Example: `import Button from '@/components/Button'`

---

## File Structure Overview

- `/app`: App router pages, layouts, and global styles.
- `/public`: Static assets (images, icons, etc.).
- `pnpm-workspace.yaml`: Workspace-wide configurations (allowed build scripts like `sharp` are defined here).
- `tsconfig.json`: TypeScript configuration.
- `eslint.config.mjs`: ESLint configuration.

---

## Task Scope & Verification

- Use the Trello card for scope and acceptance criteria. Inspect existing code first; reuse components, patterns, and design tokens. Keep unrelated changes out of the diff.
- For code changes, run lint and build and test the affected flow through its actual entry point. For UI changes, also check the affected desktop and mobile layouts, keyboard interaction, and relevant loading/error states. Report exactly what passed or could not be verified.
- Report the diff and verification results before staging or committing. Do not stage, commit, push, or merge without the owner's approval for that action.

## Database, Secrets & Admin Boundaries

- Use an isolated Neon development database for local work. Before any migration, verify the target matches the intended development project/branch/database in Neon without exposing credentials. A successful connection test alone does not verify branch identity.
- Never print or commit credentials, connection strings, or real environment files. Use placeholders in examples. Keep database access and secrets server-side.
- Do not touch production databases or deployment settings during development. Treat any production migration or deployment as a separate, explicitly approved task.
- Authorize every admin write on the server and validate its input. Do not change or remove the current login during database setup. Keep database-backed admin writes disabled on the public site until the replacement security checks pass.

## Git Workflow

1. **Branch per feature.** Inspect the worktree and start each feature on a dedicated branch from an up-to-date main (for example, feat/portfolio-projects). Do not implement features directly on main or overwrite existing uncommitted work.
2. **Review and test.** Stage only task-related files after the owner reviews the diff and verification results and approves the commit. Use Conventional Commits (feat:, fix:, docs:, chore:). Open a pull request when authorized.
3. **Squash and merge.** After required checks and affected-flow tests pass, and the owner approves the merge, squash and merge the pull request into main. Do not merge a feature that still has unverified required checks.
4. **Clean up locally.** Once GitHub confirms the squash merge, switch to main and fast-forward it from origin. Delete the local feature branch only after confirming it has no work beyond what the merged PR covered and isn't checked out in another worktree. A squash merge can make normal deletion refuse; if you cannot verify cleanup is safe, stop and report instead of forcing it. Leave remote branch deletion unchanged unless separately authorized.

---

## Progress & Feature Tracking

- **Maintain Roadmap**: Whenever you implement a new feature, fix a bug, or add a configuration:
  1. Update `ROADMAP.md` by checking off the completed task.
  2. Add a short entry describing the change in the **Change Log & Progress Ledger** section of `ROADMAP.md`.
  3. Include relevant roadmap updates in the same reviewed change; never record an unverified task as complete.


