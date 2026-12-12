#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
if [[ -f .env ]]; then
  set -a
  source .env
  set +a
fi
case "${1:-}" in
  backend)
    # Maven may replace the build artifact while the server is still reading it.
    unset ADMIN_BOOTSTRAP_EMAIL ADMIN_BOOTSTRAP_PASSWORD
    mkdir -p .local
    runtime_jar=$(mktemp "$PWD/.local/backend.XXXXXXXX.jar")
    trap 'unlink "$runtime_jar"' EXIT
    cp backend/target/waypoint-0.1.0-SNAPSHOT.jar "$runtime_jar"
    cd backend
    java -jar "$runtime_jar"
    ;;
  frontend) cd frontend; exec npm run dev ;;
  bootstrap-admin) cd backend; exec java -jar target/waypoint-0.1.0-SNAPSHOT.jar --waypoint.command=bootstrap-admin ;;
  *) printf '%s\n' 'Usage: scripts/run-local.sh backend|frontend|bootstrap-admin' >&2; exit 2 ;;
esac
