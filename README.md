# Finance Tracker

A personal budgeting and expense tracking app built to get hands-on with agentic coding — specifically [Claude Code](https://claude.ai/code). This project was less about building something novel and more about exploring what it feels like to collaborate with an AI agent on a real, deployed full-stack application from scratch.

The app is live and I use it personally. If you want to run your own instance, the setup instructions are below.

---

## What it does

- **Periods** — define time-boxed budgeting windows (e.g. a month, a pay cycle)
- **Fund Categories** — track pools of money (savings, spending funds) with optional weekly replenishment
- **Expense Categories** — label types of spending, linked to budget categories
- **Budget Categories** — set a spending cap (weekly or monthly) and track burn against it
- **Expenses** — log transactions, see them grouped by period with fund and budget summaries
- **Recurring Charges** — define bills or subscriptions that auto-generate expenses when a period is active

---

## Stack

- **Next.js 16** — App Router, React Server Components, Server Actions
- **React 19** — `useActionState` for form state
- **Prisma 7** — ORM with `@prisma/adapter-libsql` driver adapter (required for libsql/Turso)
- **Turso** — hosted SQLite via libsql (local dev uses a plain `dev.db` file)
- **Tailwind CSS 4** — utility styling, no config file
- **Vercel** — deployment platform

---

## Running locally

```bash
# 1. Clone and install
git clone https://github.com/hezeki/personalfinancetracker.git
cd personalfinancetracker/finance-tracker
npm install

# 2. Set up the local database
echo 'DATABASE_URL="file:./dev.db"' > .env
npx prisma migrate deploy

# 3. Start the dev server
npm run dev
```

App runs at `http://localhost:3000`. The SQLite database file is created at `finance-tracker/dev.db`.

---

## Deploying your own instance

### 1. Create a Turso database

Install the [Turso CLI](https://docs.turso.tech/cli/introduction), then:

```bash
turso auth login
turso db create finance-tracker
turso db show finance-tracker           # copy the URL
turso db tokens create finance-tracker  # copy the token
```

Apply the schema to the remote database:

```bash
turso db shell finance-tracker < prisma/migrations/20260513213737_init/migration.sql
```

### 2. Deploy to Vercel

1. Fork this repo and import it into [Vercel](https://vercel.com)
2. Set **Root Directory** to `finance-tracker`
3. Set **Framework Preset** to `Next.js`
4. Add environment variables:
   - `DATABASE_URL` → your Turso `libsql://...` URL
   - `TURSO_AUTH_TOKEN` → your Turso auth token
5. Deploy

Vercel auto-deploys on every push to `main`.

### Adding schema changes later

The Prisma CLI doesn't support `libsql://` for migrations directly. The workflow for schema changes:

```bash
# 1. Edit prisma/schema.prisma
# 2. Generate and apply locally
npx prisma migrate dev --name describe_your_change

# 3. Apply the new migration to Turso
turso db shell finance-tracker < prisma/migrations/<new_migration>/migration.sql

# 4. Commit and push — Vercel picks it up automatically
```

---

## Backing up your data

Turso persists data independently of deployments, but it's worth keeping occasional snapshots:

```bash
turso db shell finance-tracker ".dump" > backup_$(date +%Y-%m-%d).sql
```

Save that file somewhere safe (iCloud, email, etc.). To restore, replay it against a fresh database.

---

## Project takeaways

This was my first real experiment with agentic coding. A few honest observations:

**What worked well:**
- Claude Code handled full-stack scaffolding quickly with the schema design, server actions, and form state
- Debugging deployment issues (Vercel + Prisma 7 quirks) was genuinely collaborative; the agent held context across a long session and reasoned through failures systematically
- The dark UI aesthetic came together fast by describing a reference (caveat: used Claude.ai's own UI, so perhaps it's better at referencing itself) and iterating from there

**Where it required judgment:**
- The agent occasionally proposed abstractions or patterns beyond what the task needed, so keeping scope explicit helped
- Some framework-specific gotchas (Prisma 7 adapter vs. CLI, Tailwind 4 config changes) required verifying against actual error output rather than trusting training data alone

**Overall:** Agentic coding isn't necessarily like an autopilot. In a lot of ways it's more like a capable pairing partner that does some things more efficiently, and other things less so. You still have to understand the problem, review the output, and make judgment calls. But the iteration speed on a project like this is genuinely different and it raises the floor a bit for capability.

---

## License

Do whatever you want with this. It's a personal project, not a product.
