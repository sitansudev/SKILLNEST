#!/usr/bin/env bash
# Creates the logical commit history. Run from the repository root after reviewing the committed Prisma migration.
set -euo pipefail
stage() { msg="$1"; shift; git add -- "$@" 2>/dev/null || true; git diff --cached --quiet || git commit -m "$msg"; }

stage "chore: set up Next.js, Tailwind and project config" package.json package-lock.json .gitignore .eslintrc.json jsconfig.json next.config.mjs postcss.config.js tailwind.config.js styles public
stage "feat(db): add Prisma schema, migrations and seed data" prisma lib/prisma.js
stage "feat(auth): add Auth.js credentials login, signup and password reset" lib actions/auth.js services/passwordReset.js middleware.js app/api "app/(auth)" components/AuthForms.js components/AuthShell.js components/Field.js components/SubmitButton.js
stage "feat(resources): add browsing, search, filters and resource pages" services/resources.js actions/bookmarks.js app/resources app/page.js app/layout.js app/loading.js app/error.js app/not-found.js components hooks
stage "feat(dashboards): add student and admin dashboards" services/dashboard.js actions/resources.js app/dashboard app/admin
stage "docs: add README and environment example" README.md .env.example scripts
git add -A && (git diff --cached --quiet || git commit -m "chore: finalize project files")
echo "Done. Push with: git push -u origin main"
