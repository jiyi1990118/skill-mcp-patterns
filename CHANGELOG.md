# Changelog

## 1.3.0 (2026-06-09)

### Added
- Test infrastructure: vitest config, TypeScript test examples (16 tests), tsconfig.json
- CI pipeline: GitHub Actions workflow (Node 18/20/22, test + frontmatter validation + module completeness)
- Cross-module "See Also" references linking related modules
- Node.js version requirements (`.nvmrc`, `package.json` engines)
- `.prettierrc` formatting configuration
- `CHANGELOG.md` version tracking

### Changed
- Strengthened module 04 (Coverage): added coverage thresholds table, `validateCoverage()` code example, keyword-based `inferCategory()` classifier (71 → 154 lines)
- Synchronized Chinese README descriptions to match English detail level
- Moved `package.json` version back to SKILL.md as single source of truth
- Made `scripts/_config.sh` `sed_inplace()` cross-platform (macOS + Linux)

### Fixed
- Redundant `modelradar.db` entry in `.gitignore` (covered by `*.db`)

## 1.2.0 (2026-06-09)

### Added
- Initial module split: 13 dedicated module files extracted from monolithic SKILL.md
- SKILL.md rewritten as agent-consumable router/index (~87 lines)
- Bilingual READMEs: English (README.md) + Chinese (README.zh.md)
- Automation scripts: `scripts/bump-version.sh`, `scripts/publish.sh`, `scripts/_config.sh`
- npm package configuration (`package.json`)
- Standard `.gitignore`
- Module index with "Read when..." routing and Request-to-Module Mapping table
- Glossary of MCP terms in SKILL.md
- Updated CLAUDE.md for new module structure