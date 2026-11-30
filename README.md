# SkillNest

A minimal study-resource platform for students of the sciences: Computer Science, Physics, Chemistry, Mathematics, Biology and Engineering.

**Stack:** Next.js 15 (App Router) and React, JavaScript only, Vercel Postgres, Prisma, Tailwind CSS, Auth.js (NextAuth v4) with email and password.

## Features

- Landing page, resource browser with search and filters (branch, subject, topic, type, difficulty), pagination
- Resource types: notes, video lessons (YouTube and Vimeo embedded), links, PDFs, downloads
- Resource page with tags, author, date, viewer, save/bookmark and related resources
- Student dashboard: recently viewed, saved, subjects being explored
- Nest Mentor: authenticated AI study coaching for explanations, revision plans and step-by-step hints, powered by WebLLM in the browser
- Custom SkillNest logo and browser icon (`public/skillnest-mark.svg`)
- Admin dashboard: create, edit, publish, unpublish, categorise and delete resources
- Signup, login, logout, forgot-password and reset-password (SHA-256-hashed tokens, 1-hour expiry, single use)
- Roles `STUDENT` and `ADMIN`, enforced in middleware and again on every server action and admin page

## Requirements

- Node.js 18.18 or newer
- PostgreSQL 14 or newer (Vercel Postgres recommended)

## Setup

```bash
git clone https://github.com/sitansudev/SKILLNEST.git
cd SKILLNEST
npm install
cp .env.example .env        # then fill in the values
```

Create the database, then set `DATABASE_URL` in `.env`:

```sql
CREATE DATABASE skillnest;
```

Generate `NEXTAUTH_SECRET` with `openssl rand -base64 32`. To create the first admin, set `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` before seeding.

### Database commands

```bash
npx prisma migrate dev               # apply the committed migration locally
npm run db:seed                      # branches, subjects, topics, categories, sample resources, admin
npm run db:deploy                    # production: apply committed migrations
npm run db:studio                    # browse data
```

The initial PostgreSQL migration is committed in `prisma/migrations`, so a new environment can use `npm run db:deploy` without creating a migration first.

### Run

```bash
npm run dev      # http://localhost:3000
npm run lint
npm run build && npm start
```

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | yes | PostgreSQL connection string |
| `NEXTAUTH_URL` | yes | Public site URL, also used in reset links |
| `NEXTAUTH_SECRET` | yes | Signs session tokens |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `MAIL_FROM` | for email | Password-reset email. If `SMTP_HOST` is empty the link is printed to the server console |
| `SEED_ADMIN_NAME`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | seed only | First admin account |

## Project structure

```
app/          routes (pages, layouts, auth API route)
components/   shared UI
actions/      server actions (auth, resources, bookmarks)
services/     database queries
lib/          prisma client, auth config, validators, helpers
hooks/        client hooks (toasts)
prisma/       schema, migrations, seed
styles/       global CSS
public/       static files
scripts/      commit-stages.sh
```

## Deployment

1. Create Vercel Postgres from the project’s Storage tab, then connect it to the project as `DATABASE_URL`.
2. In Vercel, add every required production variable from `.env.example`. Use the Vercel production URL for `NEXTAUTH_URL`, a new long random value for `NEXTAUTH_SECRET`, and real SMTP credentials for password-reset email.
3. From a terminal that can reach the production database, run `DATABASE_URL="…" npm run db:deploy`, then run `DATABASE_URL="…" npm run db:seed` once if you want the included sample data and admin user.
4. Deploy from Vercel or with `npx vercel --prod`. The production build applies committed migrations and runs the idempotent seed script, creating the initial administrator when the seed credentials are configured.

## Publishing to GitHub

```bash
./scripts/commit-stages.sh    # creates staged commits: setup, database, auth, resources, dashboards, docs
git push -u origin main
```

`.env` is ignored by git. Never commit real credentials.

## Notes

- Nest Mentor uses WebLLM with the Qwen2.5 1.5B model, running locally in the student's browser. It needs a WebGPU-capable browser, sufficient device memory, and an initial model download of roughly 1 GB or more. Downloaded model files may be cached by the browser; chat is held in page memory and is not saved. The small model can make mistakes, so verify important answers.
- New signups are always `STUDENT`. Admins come from the seed script or a direct database update.
- Sample PDF and download entries use placeholder URLs and are seeded as drafts. Replace the URLs in the admin dashboard before publishing.
- Login and password-reset requests are not rate limited. Put a rate limiter (for example at your reverse proxy or with Upstash) in front of `/api/auth` and the forgot-password form before a public launch.
- Branches, subjects, topics and categories are managed through the seed file. Admin screens for them are not included.
