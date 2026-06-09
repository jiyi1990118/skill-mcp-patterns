---
name: MCP Protocol Fundamentals
description: "MCP server structure, tool/resource/prompt components, Zod schema patterns, tool annotations, output schemas, deprecation warnings, and development workflow."
read_when:
  - Understanding MCP protocol basics
  - Designing tool schemas with Zod
  - Adding tool annotations (readOnlyHint, destructiveHint, etc.)
  - Setting up output schemas with structuredContent
  - Checking what's deprecated in MCP (logging, sampling, roots)
  - Setting up development workflow with MCP Inspector
---

## Overview

This module covers the core structure of an MCP server: tools, resources, prompts, schema design, response formatting, current deprecations, and local development workflow. Use it when you need to design protocol-compliant server capabilities or validate that a server follows modern MCP conventions.

Read this when:
- Understanding MCP protocol basics
- Designing tool schemas with Zod
- Adding tool annotations such as `readOnlyHint` or `destructiveHint`
- Setting up output schemas with `structuredContent`
- Checking what is deprecated in MCP, including logging, sampling, and roots
- Setting up local development with MCP Inspector and Claude Desktop

## Server Components

MCP servers expose three main kinds of components.

### Tools

Tools are functions that an AI client can execute, such as `search_packages` or `get_package_detail`.

A tool should:
- Have a clear name that describes the action
- Define a JSON schema for parameters
- Return structured, predictable responses

### Resources

Resources are data sources the AI client can read, such as `package://npm/react`.

A resource should:
- Use a URI scheme for identification
- Support listing and content retrieval
- Optionally support subscriptions for updates

### Prompts

Prompts are reusable templates for common tasks. They are optional, but useful when a server repeatedly supports the same workflows.

A prompt can:
- Provide context and instructions
- Include parameter placeholders
- Standardize recurring user or agent interactions

## Tool Design Principles

### Naming Convention

Use a `verb_noun` format for tool names.

Good examples:
- `search_packages`
- `get_package_detail`
- `compare_packages`

Avoid vague or inconsistent names:
- `search`
- `details`
- `packageCompare`

### Parameter Schema: Zod-First

Use Zod as the source of truth for tool parameter schemas. Zod can generate JSON Schema, and `.describe()` gives the LLM meaningful parameter guidance.

```typescript
import { z } from "zod";

server.tool(
  "search_packages",
  "Search npm packages by keyword with filters",
  {
    keyword: z.string().describe("Search keyword"),
    limit: z.number().default(20).describe("Max results (1-100)")
  },
  async ({ keyword, limit }) => {
    // Tool implementation
  }
);
```

### Tool Annotations

Annotations help clients decide when and how to call tools.

```typescript
{
  name: "delete_package_cache",
  description: "Delete cached data for a package",
  annotations: {
    readOnlyHint: false,       // This tool modifies state
    destructiveHint: true,     // Data will be permanently deleted
    idempotentHint: true,      // Calling twice has the same effect
    openWorldHint: false       // No external network access
  }
}
```

Common annotations include:
- `readOnlyHint`: whether the tool only reads data
- `destructiveHint`: whether the tool can permanently alter or delete data
- `idempotentHint`: whether repeated calls produce the same result
- `openWorldHint`: whether the tool accesses external systems or networks

### Output Schema

Where practical, return both human-readable content and machine-parseable structured content.

```typescript
{
  name: "get_package_detail",
  inputSchema: {
    // Input schema
  },
  outputSchema: {
    type: "object",
    properties: {
      name: { type: "string" },
      version: { type: "string" },
      downloads: { type: "number" }
    }
  }
}
```

A response can include both `content` for the LLM and `structuredContent` for programmatic use.

```typescript
{
  content: [
    { type: "text", text: "react@18.2.0, 25M downloads" }
  ],
  structuredContent: {
    name: "react",
    version: "18.2.0",
    downloads: 25000000
  }
}
```

### Server-Level Instructions

Server-level instructions guide AI behavior beyond individual tool descriptions.

```typescript
const server = new Server(
  { name: "npm-radar", version: "1.0.0" },
  {
    capabilities: { tools: {} },
    instructions: `You are an npm package advisor.
- Use search_packages first to find candidates, then get_package_detail for deep info.
- Always compare at least 3 packages when recommending.
- Prefer packages with higher quality scores over more downloads.
- Never recommend deprecated packages without warning.`
  }
);
```

Use server-level instructions to define preferred workflows, quality rules, ordering constraints, and warnings that apply across tools.

## Response Format

Return a consistent structure from every handler.

Successful response:

```typescript
{
  content: [{ type: "text", text: "result data" }]
}
```

Expected failure response:

```typescript
{
  content: [{ type: "text", text: "Error: description" }],
  isError: true
}
```

For expected failures, return `isError: true` instead of throwing from handlers. Throwing should be reserved for truly unexpected failures that cannot be represented as a normal tool result.

## Deprecation Warnings

For MCP Spec 2025-06-18, avoid these deprecated features in new implementations.

| Feature | Status | Migration Path |
|---|---|---|
| `logging` capability | Deprecated | Use `stderr` for stdio or OpenTelemetry for HTTP |
| `sampling` capability | Deprecated | Call LLM APIs directly from your server |
| `roots` capability | Deprecated | Use tool parameters or server config |

Do not declare either of these in new servers:

```json
{ "capabilities": { "logging": {} } }
```

```json
{ "capabilities": { "sampling": {} } }
```

## Development Workflow

### Local Testing

1. Run MCP Inspector:

   ```bash
   npx @modelcontextprotocol/inspector node build/index.js
   ```

2. Test tools interactively before integrating with Claude Desktop.
3. Verify JSON schema validation works as expected.

### Claude Desktop Integration

Configure Claude Desktop with the server command and built artifact path.

```json
{
  "mcpServers": {
    "your-server": {
      "command": "node",
      "args": ["/path/to/build/index.js"]
    }
  }
}
```

On macOS, the config file is typically located at:

```text
~/Library/Application Support/Claude/claude_desktop_config.json
```

### Debugging

Use standard error for logs so they are visible in Claude Desktop logs.

Recommended checks:
- Use `console.error()` for diagnostic logs
- Inspect `~/Library/Logs/Claude/mcp*.log` for server errors
- Validate the built server directly:

  ```bash
  node build/index.js
  ```

The direct validation command should start without crashing.
