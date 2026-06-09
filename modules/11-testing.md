---
name: Testing Strategy
description: "Comprehensive MCP server testing: schema validation, MCP Inspector (UI + CLI), integration tests with Claude Desktop, fuzz testing with adversarial inputs, and CI pipeline integration."
read_when:
- Setting up testing workflow
- Writing automated tests for MCP tools
- Running Inspector CLI in CI pipeline
- Fuzz testing tool robustness
- Debugging MCP server integration
---

# Testing Strategy

A production MCP server needs tests at multiple layers: build, schema, protocol, functional, load, integration, and adversarial input.

## Test Pyramid

| Layer | Goal | Command |
|---|---|---|
| Build | TypeScript valid | `npm run build` |
| Schema | Inputs complete/valid | Zod tests |
| Protocol | Handshake + tool calls | MCP Inspector |
| Functional | Business logic correct | `npm test` |
| Load | Rate limits hold | Force refresh |
| Integration | Real client works | Claude Desktop |
| Fuzz | Bad input safe | Adversarial suite |

## 1. Build Test

```bash
npm run build
```

Must succeed with zero errors. Treat deprecated capability warnings as blockers.

## 2. Schema Validation

Every parameter needs type, description, defaults, and bounds on numerics.

```typescript
const SearchArgs = z.object({
  keyword: z.string().min(1).max(200).describe("Search keyword"),
  limit: z.number().int().min(1).max(100).default(20),
});
SearchArgs.parse({ keyword: "react", limit: 10 });
```

## 3. MCP Inspector UI

```bash
npx @modelcontextprotocol/inspector node build/index.js
```

Check: server starts, tools appear with schemas, valid calls succeed, invalid calls return errors, expected failures use `isError: true`.

## 4. Inspector CLI for CI

```bash
# List tools
npx @modelcontextprotocol/inspector node build/index.js --method tools/list

# Call a tool
npx @modelcontextprotocol/inspector node build/index.js \
  --method tools/call --tool-name search_packages --tool-arg keyword=react

# Remote server
npx @modelcontextprotocol/inspector --transport http \
  --url http://localhost:3000/mcp --method tools/list
```

## 5. Functional Tests

```bash
npm test
```

Test real behavior: search results, missing packages, data normalization, cache hits/misses, retry logic, error categories.

## 6. Load Tests

Stress expensive paths: force refresh, bulk analysis, concurrent requests. Verify batch limits, delays, zero uncontrolled 429s, p90/p99 latency.

## 7. Claude Desktop Integration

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

Verify tools appear, real queries work, errors are user-friendly.

```bash
ls ~/Library/Logs/Claude/mcp*.log
```

## 8. Fuzz Testing

Every public tool must handle adversarial input gracefully, never crash, hang, or leak secrets.

```typescript
import assert from "node:assert";

const inputs = [
  { keyword: "" },
  { keyword: "a".repeat(10_000) },
  { keyword: "<script>alert(1)</script>" },
  { keyword: "../../etc/passwd" },
  { keyword: "react", limit: -1 },
  { keyword: "react", limit: 999_999_999 },
  { keyword: null },
  { keyword: { nested: "object" } },
];

for (const input of inputs) {
  const result = await callTool("search_packages", input);
  assert(result.isError || result.content, "handle gracefully");
  assert(!JSON.stringify(result).includes(process.env.API_KEY ?? "__never__"));
}
```

## Release Gate

`npm run build && npm test && Inspector tools/list + core calls && load test && Claude smoke test && fuzz suite`.

## See Also

- [Protocol Fundamentals](01-protocol-fundamentals.md) — MCP Inspector and Claude Desktop setup
- [Checklists](13-checklists.md) — Production readiness checklist with testing gates