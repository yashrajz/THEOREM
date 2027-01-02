#!/bin/sh -e
# Needs an empty database in $DATABASE_URL.
cd "$(dirname "$0")/.."
for f in tests/auth_stub.sql migrations/00[1-5]*.sql seed_dsa.sql migrations/00[67]*.sql tests/security.sql; do
  psql "$DATABASE_URL" -q -v ON_ERROR_STOP=1 -f "$f" >/dev/null
done
echo "database tests passed"
