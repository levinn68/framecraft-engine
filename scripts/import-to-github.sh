#!/usr/bin/env bash
# FRAMECRAFT Engine v2.0.0 — One-Command GitHub Repository Import & Pages Setup
set -euo pipefail
REPO_NAME="${1:-framecraft-engine}"
VISIBILITY="${2:-public}"
if [ ! -d ".git" ]; then
  git init -b main
  git add -A
  git commit -m "feat: release FRAMECRAFT Engine v2.0.0"
fi
if command -v gh >/dev/null 2>&1; then
  gh repo create "${REPO_NAME}" --"${VISIBILITY}" --source=. --remote=origin --push
  OWNER=$(gh api user -q .login)
  gh api -X POST "repos/${OWNER}/${REPO_NAME}/pages" -f "source[branch]=main" -f "source[path]=/docs" || true
  echo "Repository: https://github.com/${OWNER}/${REPO_NAME}"
  echo "Workbench: https://${OWNER}.github.io/${REPO_NAME}/"
fi
