#!/usr/bin/env bash
# Applique les migrations à une base PostgreSQL jetable puis joue les tests de permissions.
# Prérequis : PostgreSQL 15+ installé localement (initdb, pg_ctl, psql). PGBIN peut préciser leur dossier.
set -euo pipefail
cd "$(dirname "$0")/.."
PGBIN="${PGBIN:-$(dirname "$(command -v initdb || ls -d /usr/lib/postgresql/*/bin/initdb | tail -1)")}"
work="$(mktemp -d)"; chmod 755 "$work"
run() { if [ "$(id -u)" = 0 ]; then su postgres -c "$*"; else bash -c "$*"; fi; }
[ "$(id -u)" = 0 ] && chown postgres "$work"
trap 'run "$PGBIN/pg_ctl -D $work/data stop -m immediate" >/dev/null 2>&1 || true; rm -rf "$work"' EXIT
run "$PGBIN/initdb -D $work/data -U postgres -A trust -E UTF8 --locale=C.UTF-8" >/dev/null
run "$PGBIN/pg_ctl -D $work/data -o \"-p 54329 -k $work -c listen_addresses=''\" -l $work/log -w start" >/dev/null
psql_() { psql -q -v ON_ERROR_STOP=1 -h "$work" -p 54329 -U postgres -d postgres "$@"; }
psql_ -f supabase/tests/local_stubs.sql
for f in supabase/migrations/*.sql; do psql_ -f "$f"; done
out="$(psql_ -f supabase/tests/rls_test.sql 2>&1)" || { echo "$out" | grep -E 'OK|ECHEC|ERROR'; exit 1; }
echo "$out" | grep -o 'OK  .*'
echo "---"; echo "$(echo "$out" | grep -c 'OK  ') vérifications réussies"
