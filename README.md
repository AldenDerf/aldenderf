This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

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

### Run the application

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
