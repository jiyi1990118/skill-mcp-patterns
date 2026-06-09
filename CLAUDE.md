# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This repository contains the **skill-mcp-patterns** skill for systematically designing, building, and optimizing Model Context Protocol (MCP) servers from prototype to production. The skill is organized as 13 modular files under `modules/` with `SKILL.md` as the router/index.

**Purpose**: Guide developers through transforming MCP servers by focusing on data accuracy, performance, coverage, reliability, automation, documentation, and architectural best practices.

**Target Audience**: Developers building or optimizing MCP servers with TypeScript/JavaScript, REST APIs, and databases.

## Repository Structure

```
skill-mcp-patterns/
├── SKILL.md              # Module index / router (<100 lines)
├── CLAUDE.md             # AI collaboration guide (this file)
├── README.md             # English documentation
├── README.zh.md          # Chinese documentation
├── package.json          # npm package config
├── vitest.config.ts      # Test runner configuration
├── .nvmrc                # Node.js version requirement
├── .github/workflows/    # CI pipeline
│   └── ci.yml
├── src/                  # Example code (for reference)
│   └── __tests__/
│       └── mcp-patterns.test.ts
├── modules/              # Core skill content (13 modules)
│   ├── 01-protocol-fundamentals.md
│   ├── 02-data-accuracy.md
│   ├── 03-performance.md
│   ├── 04-coverage.md
│   ├── 05-reliability.md
│   ├── 06-automation.md
│   ├── 07-documentation.md
│   ├── 08-architecture.md
│   ├── 09-anti-patterns.md
│   ├── 10-frameworks.md
│   ├── 11-testing.md
│   ├── 12-deployment.md
│   └── 13-checklists.md
├── scripts/              # Automation scripts
│   ├── _config.sh
│   ├── bump-version.sh
│   └── publish.sh
└── modelradar.db         # Example SQLite database (gitignored, for local reference only)
```

**Entry Point**: `SKILL.md` — agent reads this first, then loads relevant modules dynamically.

## How to Work with This Skill

### Adding a New Module

1. Create a file in `modules/` with sequential numbering and a descriptive name
2. Include frontmatter: `name`, `description`, `read_when`
3. Start content with `## Overview` and `Read this when:`
4. Update the Module Index table in `SKILL.md`
5. Update the module structure in both `README.md` and `README.zh.md`

### Modifying an Existing Module

- Edit the module file directly; it is self-contained markdown
- If the change affects cross-module references, update `SKILL.md` index accordingly

### Publishing a Release

1. Run `bash scripts/bump-version.sh [patch|minor|major]` to update version
2. Run `bash scripts/publish.sh "description of changes"` to commit, tag, and optionally publish to npm

### Validation

Before publishing:
- Verify all 13 module files exist and open correctly
- Run `npm test` to verify pattern examples pass
- Check that the Module Index in `SKILL.md` has correct paths
- Validate README content matches in both English and Chinese
- Test `bump-version.sh` updates version correctly
- Ensure CI workflow passes (`.github/workflows/ci.yml`)

## Key MCP Design Principles

1. **Zod schema-first** — All frameworks converge on Zod + `.describe()` for LLM-facing schemas
2. **Use-case orientation** — Design tools around user workflows, not 1:1 API endpoint mapping
3. **Context minimization** — Filter and normalize API responses before returning to LLM
4. **Tool annotations** — Use readOnlyHint, destructiveHint, idempotentHint, openWorldHint
5. **Output schema** — Return both human-readable `content` and machine-parseable `structuredContent`
6. **Server instructions** — Guide AI behavior with rich server-level `instructions` field
7. **Domain-prefixed naming** — Prefix tools by domain for large servers (e.g., `docs_*`, `onelake_*`)
8. **Deprecation awareness** — `logging` and `sampling` are deprecated (2025-06). Use stderr/OpenTelemetry instead
9. **Transport-independent core** — Separate capability registration from transport selection
10. **Provider-native auth** — Never store tokens in MCP server; delegate to provider SDKs (Azure RBAC, OAuth 2.1)

## References

- **MCP Protocol**: https://modelcontextprotocol.io
- **Official SDK (TypeScript)**: https://github.com/modelcontextprotocol/typescript-sdk
- **MCP Servers Reference**: https://github.com/modelcontextprotocol/servers
- **Best Practices List**: https://github.com/lirantal/awesome-mcp-best-practices
- **Streamable HTTP Template**: https://github.com/iceener/streamable-mcp-server-template
- **npm Registry API**: https://github.com/npm/registry

## Database Context

`modelradar.db`: Example SQLite database for MCP optimization patterns (not committed to git; covered by `*.db` in .gitignore). Demonstrates: caching layer, data refresh strategies, query optimization, error tracking.