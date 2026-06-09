# skill-mcp-patterns

[![CI](https://github.com/jiyi1990118/skill-mcp-patterns/actions/workflows/ci.yml/badge.svg)](https://github.com/jiyi1990118/skill-mcp-patterns/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/@npm_xiyuan/skill-mcp-patterns)](https://www.npmjs.com/package/@npm_xiyuan/skill-mcp-patterns)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

Production-ready **MCP server patterns and best practices** — from protocol design to production deployment. Covers Zod schemas, tool annotations, output schemas, parallel processing, multi-layer caching, retry logic, rate limiting, RFC 7807 error design, STDIO/Streamable HTTP/Edge deployment, OAuth 2.1, and full production checklists across 13 self-contained modules.

[中文文档](README.zh.md)

## Overview

This skill provides a comprehensive framework for MCP server development, covering everything from protocol fundamentals to production deployment. It is structured as an **agent-consumable skill** with modular documentation that Claude Code (or any AI agent) can reference by index.

## Quick Start

```bash
# Clone the repository
git clone <repo-url>
cd skill-mcp-patterns

# Install dependencies (required for running tests locally)
npm install

# Use with Claude Code
# Claude will automatically read SKILL.md to discover the module index
```

When you need MCP optimization help, Claude will:
1. Read `SKILL.md` (the module index / router)
2. Dynamically load relevant modules based on your request
3. Apply the guidance to your specific code

## Module Structure

```
skill-mcp-patterns/
├── SKILL.md                        # Module index / router
├── CLAUDE.md                       # Project-level guidance
├── README.md                       # This file (English)
├── README.zh.md                    # Documentation (Chinese)
├── package.json                    # npm package config
├── vitest.config.ts                # Test runner configuration
├── .nvmrc                          # Node.js version requirement
├── .github/workflows/              # CI pipeline
│   └── ci.yml
├── src/                            # Example code
│   └── __tests__/
│       └── mcp-patterns.test.ts
├── modules/                        # Core skill content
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
└── scripts/                        # Automation
    ├── _config.sh
    ├── bump-version.sh
    └── publish.sh
```

## Modules at a Glance

| # | Module | Covers |
|---|--------|--------|
| 01 | Protocol Fundamentals | Server components, Zod schemas, tool annotations, output schemas, deprecations |
| 02 | Data Accuracy | Real data sources, hybrid caching, data integrity |
| 03 | Performance | Parallel processing, cache TTLs, batch + delay |
| 04 | Coverage | Dataset expansion, categorization, test coverage |
| 05 | Reliability | Retry logic, rate limiting, error design, graceful degradation |
| 06 | Automation | Background refresh, data cleanup, server notifications |
| 07 | Documentation | Version management, npm publishing |
| 08 | Architecture | Layered design, middleware, registry, resources, prompts, observability, config, composition, pagination |
| 09 | Anti-Patterns | 16 common pitfalls to avoid |
| 10 | Frameworks | SDK vs fastmcp vs mcp-framework vs mcp-ts-core comparisons |
| 11 | Testing | Test pyramid, MCP Inspector CI, fuzz testing |
| 12 | Deployment | Transport selection, Streamable HTTP, OAuth, Edge/Workers |
| 13 | Checklists | Success metrics, troubleshooting, completion checklist |

## User Manual

This skill provides **12 core capabilities** for MCP server development. Use the example prompts below with Claude Code to invoke each capability.

### Capability Table

| # | Capability | Description | Example Prompts |
|---|-----------|-------------|-----------------|
| 01 | **Protocol Design** | Design MCP server structure, tools, resources, prompts, Zod schemas, annotations, and output schemas | • "帮我为新的 MCP 服务器设计工具和资源架构"<br>• "Add Zod schemas and tool annotations to my search tool"<br>• "Design a server-level instructions block for my npm advisor server"<br>• "What's the correct way to set up outputSchema with structuredContent?"<br>• "Check if my server uses any deprecated MCP features" |
| 02 | **Data Accuracy Audit** | Find and replace hardcoded/estimated data with real API sources, verify integrity, set up multi-layer caching | • "帮我排查 MCP 服务器中的数据准确性问题和硬编码值"<br>• "Find estimated values in my trending tool and replace them with real API data"<br>• "Add data integrity checks after fetching from upstream"<br>• "Design a hybrid architecture with multi-layer caching for my server"<br>• "Set up different cache TTLs based on data type" |
| 03 | **Performance Tuning** | Profile bottlenecks, parallelize serial calls, configure cache strategies, implement batch+delay | • "我的 MCP 服务器很慢，帮我做性能分析和优化"<br>• "Convert my serial API calls to parallel processing with batch limits"<br>• "Set up intelligent caching with different TTLs for rankings vs detail data"<br>• "Add batch+delay pattern to protect upstream API rate limits"<br>• "Help me benchmark before and after optimization" |
| 04 | **Coverage Expansion** | Broaden datasets, define coverage thresholds, implement keyword-based categorization | • "帮我扩展 MCP 服务器的数据覆盖范围和分类体系"<br>• "Expand my dataset from 15 packages to 100+ with proper categorization"<br>• "Add coverage validation that checks minimum items per category"<br>• "Implement an auto-categorization function using keyword rules"<br>• "Verify edge cases are covered: missing data, deprecated items" |
| 05 | **Reliability Engineering** | Add retry logic, rate limiting, standardized error responses, graceful degradation, security validation | • "帮我的 MCP 服务器增加重试机制和错误处理"<br>• "Add exponential backoff retry logic to my API calls"<br>• "Design standardized error responses with McpError and formatError"<br>• "Implement graceful degradation when upstream APIs are down"<br>• "Add input validation and security checks to my tool handlers" |
| 06 | **Background Automation** | Set up auto-refresh with prewarming, data cleanup by retention policy, server-initiated notifications | • "帮我的 MCP 服务器添加后台数据自动刷新机制"<br>• "Add setInterval auto-refresh with startup prewarming"<br>• "Set up data cleanup with retention rules per data type"<br>• "Implement server notifications on data changes"<br>• "Create a combined maintenance flow: refresh + detect changes + cleanup + notify" |
| 07 | **Architecture Review** | Review and improve server architecture: layered design, middleware chain, registry pattern, pagination | • "帮我审查 MCP 服务器的架构设计是否合理"<br>• "Refactor my tool handlers to follow layered architecture"<br>• "Add middleware chain for logging, caching, and auth"<br>• "Implement cursor-based pagination for large result sets"<br>• "Review my project structure against recommended patterns" |
| 08 | **Anti-Pattern Detection** | Scan codebase for 16 common MCP pitfalls: over-caching, raw API dumps, 1:1 API mapping, missing server instructions | • "帮我审查 MCP 代码是否存在常见的反模式"<br>• "Check my server against the 16 common MCP anti-patterns"<br>• "Find places where I'm doing raw API dumps or 1:1 endpoint mapping"<br>• "Review if my tool names and server instructions follow best practices"<br>• "Identify premature optimization or missing context minimization" |
| 09 | **Framework Selection** | Compare and select the right MCP framework: Official SDK, fastmcp, mcp-framework, mcp-ts-core, zero-mcp | • "帮我选择适合我的场景的 MCP 框架"<br>• "Compare fastmcp vs official SDK for my use case"<br>• "Which MCP framework is best for an agent-built production server?"<br>• "I need OAuth and quick setup — which framework should I pick?"<br>• "Evaluate mcp-framework scaffolding vs mcp-ts-core contract-first approach" |
| 10 | **Testing & Validation** | Set up test pyramid, run MCP Inspector in CI, write fuzz tests for adversarial inputs | • "帮我的 MCP 服务器搭建完整的测试体系"<br>• "Set up the MCP test pyramid: build, schema, protocol, functional, load, integration"<br>• "Add MCP Inspector CLI commands to my CI pipeline"<br>• "Write fuzz tests to verify adversarial input safety"<br>• "Create a pre-release validation script: build + test + Inspector + fuzz" |
| 11 | **Deployment Planning** | Choose transport (STDIO/SSE/HTTP/Edge), configure OAuth, Dockerize, deploy to edge runtimes | • "帮我的 MCP 服务器设计部署方案"<br>• "Should I use STDIO, SSE, or Streamable HTTP for my server?"<br>• "Set up OAuth 2.1/PKCE authentication for my remote MCP server"<br>• "Create a Dockerfile and deployment config for production"<br>• "Deploy my MCP server to Cloudflare Workers" |
| 12 | **Production Readiness** | Full checklist verification: metrics, troubleshooting, security, observability, release decision | • "帮我对 MCP 服务器做上线前的最终检查"<br>• "Run the full production readiness checklist against my server"<br>• "Check my success metrics: p90 latency, error rate, cache hit ratio"<br>• "Troubleshoot why my server is hitting rate limits"<br>• "Verify all observability: structured logs, metrics, health check endpoint" |

### How to Use

1. Open your MCP server project in Claude Code
2. Make sure this skill is accessible in your project context
3. Pick an **Example Prompt** from the table above and say it to Claude
4. Claude will read the relevant module(s) and apply the guidance to your code

For multi-phase optimization, follow the recommended order:

```
Accuracy → Performance → Coverage → Reliability → Automation → Documentation
```

## Contributing

1. Create or update a module in `modules/`
2. Update the module index in `SKILL.md` if adding a new module
3. Run `npm test` to verify pattern examples still pass
4. Run `bash scripts/bump-version.sh [patch|minor|major]` to bump version
5. Run `bash scripts/publish.sh "description of changes"` to commit and publish

## Links

- [MCP Specification](https://spec.modelcontextprotocol.io/)
- [MCP Inspector](https://github.com/modelcontextprotocol/inspector)
- [Claude Code Skills](https://docs.anthropic.com/en/docs/claude-code/skills)