#!/bin/bash
# bump-version.sh - Semantic version bump for MCP skill
# Usage: ./scripts/bump-version.sh [major|minor|patch]
# Default: patch

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/_config.sh"

BUMP_TYPE="${1:-patch}"

# Get current version from SKILL.md
CURRENT_VERSION=$(get_current_version)
if [ -z "$CURRENT_VERSION" ]; then
  echo "ERROR: Could not find version in SKILL.md"
  exit 1
fi

IFS='.' read -r MAJOR MINOR PATCH <<< "$CURRENT_VERSION"

case "$BUMP_TYPE" in
  major)
    MAJOR=$((MAJOR + 1))
    MINOR=0
    PATCH=0
    ;;
  minor)
    MINOR=$((MINOR + 1))
    PATCH=0
    ;;
  patch)
    PATCH=$((PATCH + 1))
    ;;
  *)
    echo "Usage: $0 [major|minor|patch]"
    exit 1
    ;;
esac

NEW_VERSION="${MAJOR}.${MINOR}.${PATCH}"

update_skill_version "$NEW_VERSION"
update_package_version "$NEW_VERSION"

echo "Version bumped: $CURRENT_VERSION → $NEW_VERSION ($BUMP_TYPE)"
echo "Updated: SKILL.md"
[ -f "$PROJECT_DIR/package.json" ] && echo "Updated: package.json"