---
name: skill-mcp-patterns
description: "Production-ready MCP server patterns: design tools with Zod schemas, tool annotations, and output schemas; optimize with parallel processing, multi-layer caching, and batch+delay; harden with retry logic, rate limiting, and RFC 7807 errors; deploy via STDIO, Streamable HTTP, or Edge runtimes with OAuth 2.1 — 13 modules covering the full lifecycle from protocol fundamentals to production checklists."
version: 1.3.0
last_updated: 2026-06-09
prerequisites:
  - Understanding of MCP server architecture
  - TypeScript/JavaScript proficiency
  - Experience with REST APIs
  - Familiarity with SQLite or similar databases
  - Git and npm knowledge
---

# Skill MCP Patterns

A systematic approach to designing, building, and optimizing Model Context Protocol (MCP) servers for production, based on real-world experience with tools like npm-radar and model-radar.

## Workflow

```
User Request
    │
    ▼
┌─────────────────────────────────────────────────┐
│  1. Accuracy  │  Verify data sources are real    │
│  2. Performance│  Profile + cache + parallelize   │
│  3. Coverage   │  Expand datasets                 │
│  4. Reliability│  Retry + rate limit + security   │
│  5. Automation │  Background refresh + cleanup    │
│  6. Documentation│  README + npm publish          │
└─────────────────────────────────────────────────┘
```

## When to Use This Skill

- Starting a new MCP server from scratch
- Refactoring an existing server for production readiness
- Debugging performance, reliability, or data accuracy issues
- Reviewing a PR or design for an MCP server

## Prerequisites

- Understanding of MCP server architecture
- TypeScript/JavaScript
- REST API experience
- Git and npm

## Module Index

| # | Module | Read when... |
|---|--------|-------------|
| 01 | [Protocol Fundamentals](modules/01-protocol-fundamentals.md) | Understanding MCP basics, Zod schemas, tool annotations, output schemas, deprecations, dev workflow |
| 02 | [Data Accuracy](modules/02-data-accuracy.md) | Data doesn't match official sources, finding hardcoded values, setting up caching |
| 03 | [Performance](modules/03-performance.md) | Slow responses (>2s), parallelizing calls, batch processing, cache TTLs |
| 04 | [Coverage](modules/04-coverage.md) | Need more data coverage, enhancing categorization, verifying test coverage |
| 05 | [Reliability](modules/05-reliability.md) | Adding retry logic, rate limiting, error responses, graceful degradation, security |
| 06 | [Automation](modules/06-automation.md) | Stale data, background refresh, cleanup routines, server-initiated notifications |
| 07 | [Documentation](modules/07-documentation.md) | Preparing for release, version management, npm publishing |
| 08 | [Architecture](modules/08-architecture.md) | Layered design, middleware, registry pattern, resource URIs, observability, config, composition, pagination |
| 09 | [Anti-Patterns](modules/09-anti-patterns.md) | Reviewing common mistakes (over-fetching, missing pagination, tight coupling, etc.) |
| 10 | [Frameworks](modules/10-frameworks.md) | Choosing an MCP framework (SDK vs fastmcp vs mcp-framework vs mcp-ts-core), similar-system design patterns |
| 11 | [Testing](modules/11-testing.md) | Setting up testing, MCP Inspector CI, fuzz testing, integration tests |
| 12 | [Deployment](modules/12-deployment.md) | Transport selection, Streamable HTTP, OAuth, Edge/Workers deployment |
| 13 | [Checklists](modules/13-checklists.md) | Measuring success, troubleshooting, production readiness verification |

## Request-to-Module Mapping

| User says... | Start with module(s) |
|-------------|---------------------|
| "Design a new MCP server" | 01 → 08 → 10 |
| "My server is slow" | 03 → 02 |
| "Data is wrong / inaccurate" | 02 |
| "Server crashes under load" | 05 → 12 |
| "Ready to publish" | 07 → 13 |
| "How to test my server" | 11 |
| "Review my PR / architecture" | 08 → 09 → 13 |
| "Deploy to production" | 12 → 05 |
| "Choosing a framework" | 10 |
| "Full optimization pass" | 01 → 02 → 03 → 04 → 05 → 06 → 07 → 13 |

## Glossary

| Term | Definition |
|------|-----------|
| MCP | Model Context Protocol — connects AI models to external data/tools |
| Tool | A function the AI can execute (e.g., `search_packages`) |
| Resource | A data source the AI can read (URI-addressable) |
| Prompt | A reusable template for common tasks |
| Tool Annotation | Metadata about tool behavior (readOnlyHint, destructiveHint, idempotentHint, openWorldHint) |
| Output Schema | Optional machine-parseable response schema alongside human-readable content |
| Streamable HTTP | Recommended remote transport (deprecates pure SSE) |
| Zod | Schema validation library, de facto standard across MCP frameworks |
| isError | Response flag indicating expected failure (use instead of throwing) |
| Inspector | MCP development tool (`npx @modelcontextprotocol/inspector`) |