#!/bin/sh
set -e

mkdir -p /app/data /app/public/uploads

echo "[Entrypoint] Syncing Prisma schema to database..."
npx prisma db push --skip-generate

if [ "${SEED_ON_BOOT:-true}" = "true" ]; then
  echo "[Entrypoint] Checking initial seed data..."
  npx tsx prisma/seed.ts || true
fi

echo "[Entrypoint] Starting Next.js server..."
exec npm run start
