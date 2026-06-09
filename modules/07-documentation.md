---
name: Documentation & Publishing
description: "Phase 6: updating documentation, semantic versioning, migration guides, and publishing to npm."
read_when:
- Preparing for release
- Writing README documentation
- Managing semantic versions
- Publishing to npm
---

## Overview

Documentation and publishing make an optimized MCP server usable, discoverable, and safe to upgrade. This module covers release-ready README updates, semantic versioning, migration notes, and an npm publishing checklist.

Read this when:
- You are preparing a production release.
- New tools, resources, prompts, or configuration options were added.
- A release includes breaking changes or migration steps.
- You need a final checklist before publishing to npm.

## Update Documentation

A release is not complete until users can install, configure, and verify it without reading the source code.

Update the README with:

- Installation instructions: npm package name, Node.js version, and transport expectations.
- Client configuration: Claude Desktop, CLI, or HTTP/SSE setup examples.
- Tool list: name, purpose, inputs, defaults, and representative output.
- Resource list: URI schemes, example URIs, MIME types, and freshness expectations.
- Prompt list: prompt names, required arguments, and intended workflows.
- Configuration: required and optional environment variables.
- Architecture: high-level handler → service → repository → infrastructure flow.
- Data strategy: live API calls, cache TTLs, background refresh, and cleanup.
- Error behavior: retryable errors, validation errors, and degraded responses.
- Performance metrics: response time targets, refresh duration, cache hit rate.
- Limitations: API quota constraints, unsupported data sources, known edge cases.

Prefer concise examples that users can copy:

```json
{
  "mcpServers": {
    "package-radar": {
      "command": "node",
      "args": ["/absolute/path/to/build/index.js"],
      "env": {
        "CACHE_TTL": "3600",
        "REFRESH_INTERVAL": "3600000"
      }
    }
  }
}
```

Document behavior, not just signatures. Explain which tool to call first, when to use cached rankings versus live detail tools, and how stale data is refreshed.

## Version Management

Use semantic versioning:

- `PATCH` for bug fixes, documentation corrections, and internal refactors with no behavior change.
- `MINOR` for backward-compatible tools, parameters, resources, prompts, and metrics.
- `MAJOR` for breaking changes to tool names, schemas, output shapes, resource URIs, auth, or required configuration.

Before changing a public contract, decide whether you can preserve backward compatibility with:

- Optional parameters with defaults.
- Aliases for renamed tools.
- Additional fields rather than renamed fields.
- Deprecation notices before removal.

For breaking changes, write a migration guide that includes:

1. What changed.
2. Why it changed.
3. Who is affected.
4. Before/after configuration or tool-call examples.
5. Exact upgrade steps.
6. Rollback guidance.

## Publishing Checklist

Run the release checklist from a clean working tree when possible.

1. Build locally.
   ```bash
   npm run build
   ```
2. Run tests and validation.
   ```bash
   npm test
   npx @modelcontextprotocol/inspector node build/index.js --method tools/list
   ```
3. Verify README examples match the current package name, paths, and tool schemas.
4. Check package metadata: `name`, `version`, `description`, `bin`, `files`, `license`, and repository URL.
5. Update `package.json` version according to SemVer.
6. Update changelog or release notes with user-visible changes.
7. Test installation in a temporary directory if publishing a CLI or executable server.
8. Commit with a descriptive release message.
9. Push to git and create a version tag if your project uses tags.
10. Publish to npm.
    ```bash
    npm publish
    ```
11. Install the published package and smoke-test the MCP server.
12. Announce upgrade notes, especially for breaking changes.

## Release Quality Bar

A release is ready when users can answer these questions from documentation alone:

- What does this MCP server do?
- How do I install and configure it?
- Which tools, resources, and prompts are available?
- What data is cached, refreshed, or cleaned up?
- What changed in this version?
- How do I migrate safely?
