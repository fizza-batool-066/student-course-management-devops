#!/usr/bin/env bash
set -euo pipefail

MODE="${1:-fs}"
TARGET="${2:-.}"
SEVERITY="${TRIVY_SEVERITY:-HIGH,CRITICAL}"

if ! command -v trivy >/dev/null 2>&1; then
  echo "Trivy is not installed. Install from https://aquasecurity.github.io/trivy/"
  exit 1
fi

echo "Running Trivy ${MODE} scan on: ${TARGET} (severity: ${SEVERITY})"

if [ "${MODE}" = "image" ]; then
  trivy image --exit-code 0 --severity "${SEVERITY}" --ignore-unfixed "${TARGET}"
else
  trivy fs --exit-code 0 --severity "${SEVERITY}" --scanners vuln,secret,misconfig --skip-dirs node_modules,dist "${TARGET}"
fi
