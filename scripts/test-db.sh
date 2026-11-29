#!/usr/bin/env bash
# Runs the Supabase migrations + tenant-isolation tests against a throwaway
# local PostgreSQL cluster (no Docker / Supabase CLI needed).
# Requires PostgreSQL >= 15 binaries (initdb, pg_ctl, psql).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BIN="${PG_BIN:-$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -V | tail -1 || true)}"
[ -n "$BIN" ] || BIN="$(pg_config --bindir)"
PORT="${PG_TEST_PORT:-54329}"
WORK="$(mktemp -d)"

# PostgreSQL refuses to run as root; delegate to the postgres user if needed.
run() {
  if [ "$(id -u)" = "0" ]; then runuser -u postgres -- "$@"; else "$@"; fi
}

cleanup() {
  run "$BIN/pg_ctl" -D "$WORK/data" -m immediate stop >/dev/null 2>&1 || true
  rm -rf "$WORK"
}
trap cleanup EXIT

if [ "$(id -u)" = "0" ]; then chown postgres "$WORK"; fi
run "$BIN/initdb" -D "$WORK/data" -U postgres -A trust >/dev/null
run "$BIN/pg_ctl" -D "$WORK/data" -o "-p $PORT -k $WORK -c listen_addresses=''" -l "$WORK/log" -w start >/dev/null

psql_db() { run "$BIN/psql" -h "$WORK" -p "$PORT" -U postgres -X -q -v ON_ERROR_STOP=1 "$@"; }
psql_db -d postgres -c "create database nexora_test"

# Files are piped on stdin so the postgres user needs no access to the repo.
for f in "$ROOT/supabase/tests/00_supabase_stub.sql" "$ROOT"/supabase/migrations/*.sql; do
  echo "→ applying $(basename "$f")"
  psql_db -d nexora_test < "$f"
done

echo "→ running RLS tests"
psql_db -d nexora_test < "$ROOT/supabase/tests/10_rls_isolation.sql"
