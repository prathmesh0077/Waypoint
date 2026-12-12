#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
: "${DB_USERNAME:?Set the PostgreSQL test role}"
: "${DB_PASSWORD:?Set the PostgreSQL test password}"
: "${WAYPOINT_TEST_ADMIN_EMAIL:?Choose a synthetic admin email}"
: "${WAYPOINT_TEST_ADMIN_PASSWORD:?Choose a synthetic admin password}"
export DB_NAME=waypoint_test
unset DB_URL
jar=backend/target/waypoint-0.1.0-SNAPSHOT.jar
if [[ ! -f "$jar" ]]; then
  printf '%s\n' 'Build the backend with ./mvnw package first.' >&2
  exit 1
fi
ADMIN_BOOTSTRAP_EMAIL="$WAYPOINT_TEST_ADMIN_EMAIL" ADMIN_BOOTSTRAP_PASSWORD="$WAYPOINT_TEST_ADMIN_PASSWORD" \
  java -jar "$jar" --waypoint.command=bootstrap-admin
cd frontend
exec npm run test:e2e -- "$@"
