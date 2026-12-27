#!/usr/bin/env bash
# Start or stop the app and monitoring with one command: ./scripts/stack.sh up|down
set -euo pipefail
cd "$(dirname "$0")/.."
monitoring="monitoring/docker-compose.monitoring.yml"
case "${1:-}" in
  up)
    docker compose up -d --build --wait
    docker compose -f "$monitoring" up -d
    ;;
  down)
    docker compose -f "$monitoring" down
    docker compose down
    ;;
  *)
    echo "Usage: $0 up|down" >&2
    exit 1
    ;;
esac
