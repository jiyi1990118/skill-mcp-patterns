#!/bin/bash
# _config.sh - Shared configuration for MCP skill scripts
# Source this file: source "$(dirname "$0")/_config.sh"

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

# Cross-platform sed in-place editing
# Usage: sed_inplace "file" "expression"
sed_inplace() {
  local file="$1"
  local expr="$2"
  if [[ "$(uname)" == "Darwin" ]]; then
    sed -i '' "$expr" "$file"
  else
    sed -i "$expr" "$file"
  fi
}

# Extract current version from SKILL.md frontmatter
get_current_version() {
  grep "^version:" "$PROJECT_DIR/SKILL.md" | awk '{print $2}'
}

# Extract package version from package.json (if exists)
get_package_version() {
  if [ -f "$PROJECT_DIR/package.json" ]; then
    grep '"version"' "$PROJECT_DIR/package.json" | head -1 | sed 's/.*: "*//' | sed 's/",*//'
  fi
}

# Check if git repo is initialized
is_git_repo() {
  git -C "$PROJECT_DIR" rev-parse --git-dir > /dev/null 2>&1
}

# Check if logged into npm
is_npm_logged_in() {
  npm whoami > /dev/null 2>&1
}

# Update version in SKILL.md frontmatter
update_skill_version() {
  local new_version="$1"
  local today="$(date +%Y-%m-%d)"
  sed_inplace "$PROJECT_DIR/SKILL.md" "s/^version:.*/version: $new_version/"
  sed_inplace "$PROJECT_DIR/SKILL.md" "s/^last_updated:.*/last_updated: $today/"
}

# Update version in package.json
update_package_version() {
  local new_version="$1"
  if [ -f "$PROJECT_DIR/package.json" ]; then
    sed_inplace "$PROJECT_DIR/package.json" "s/\"version\": \".*\"/\"version\": \"$new_version\"/"
  fi
}