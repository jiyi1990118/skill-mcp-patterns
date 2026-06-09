#!/bin/bash
# publish.sh - Git commit + tag + npm publish
# Usage: ./scripts/publish.sh "commit message describing changes"

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/_config.sh"

if [ $# -eq 0 ]; then
  echo "Usage: $0 \"commit message\""
  echo ""
  echo "Bump version first: ./scripts/bump-version.sh [major|minor|patch]"
  exit 1
fi

COMMIT_MSG="$1"

# Verify git repo
if ! is_git_repo; then
  echo "ERROR: Not a git repository. Run 'git init' first."
  exit 1
fi

VERSION=$(get_current_version)
if [ -z "$VERSION" ]; then
  echo "ERROR: Could not determine version from SKILL.md"
  exit 1
fi

echo "Publishing version $VERSION..."
echo ""

# Git operations
git -C "$PROJECT_DIR" add -A
git -C "$PROJECT_DIR" commit -m "$COMMIT_MSG"
git -C "$PROJECT_DIR" tag -a "v$VERSION" -m "Version $VERSION"

echo ""
echo "✓ Git commit created: $COMMIT_MSG"
echo "✓ Git tag created: v$VERSION"

# Check for remote
if git -C "$PROJECT_DIR" remote -v | grep -q origin; then
  echo ""
  echo "Remote 'origin' found. Push? (y/N)"
  read -r PUSH_ANSWER
  if [ "$PUSH_ANSWER" = "y" ] || [ "$PUSH_ANSWER" = "Y" ]; then
    git -C "$PROJECT_DIR" push origin main
    git -C "$PROJECT_DIR" push origin "v$VERSION"
    echo "✓ Pushed to origin"
  fi
fi

# npm publish (only if logged into npm)
if [ -f "$PROJECT_DIR/package.json" ] && is_npm_logged_in; then
  echo ""
  echo "npm publish available. Publish? (y/N)"
  read -r NPM_ANSWER
  if [ "$NPM_ANSWER" = "y" ] || [ "$NPM_ANSWER" = "Y" ]; then
    cd "$PROJECT_DIR"
    npm publish
    echo "✓ Published to npm"
  fi
fi

echo ""
echo "Done! Version $VERSION published."