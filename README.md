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

Use Node.js 20.12+ and the PostgreSQL command-line client (`psql`). On Windows,
the script finds clients installed under `C:\Program Files\PostgreSQL` automatically;
a local database server is not required. For a custom installation, set
`PORTFOLIO_PSQL` to the full executable path. Credentials are never printed.
If `[FAIL]` appears, follow the DNS/network/authentication guidance in the terminal.
