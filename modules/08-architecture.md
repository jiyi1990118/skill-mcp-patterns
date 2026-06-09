---
name: Architecture & Design Patterns
description: "MCP tool architecture: layered design, middleware chains, registry pattern, resource URI design, prompt templates, observability, configuration management, tool composition, pagination, and project structure."
read_when:
- Designing MCP server architecture
- Implementing layered architecture
- Adding middleware for cross-cutting concerns
- Decoupling tool registration with registry pattern
- Designing resource URIs
- Setting up structured logging and metrics
- Health check endpoint design
- Environment-based configuration
- Designing composable tool workflows
- Implementing cursor-based pagination
- Need recommended project structure
---

## Overview

Architecture patterns help structure MCP servers for maintainability, testability, and production readiness. This module covers tool design principles, internal layering, middleware, registries, resource and prompt design, observability, configuration, composition, pagination, and a recommended project layout.

Read this when:
- Tool handlers are growing too large.
- You need to add logging, caching, auth, or rate limiting consistently.
- Tool registration is tightly coupled to server startup.
- Resource URIs or prompt templates need a stable design.
- You are preparing an MCP server for production operations.
- Large result sets are filling the model context window.

### Architecture Overview

Production MCP servers need clear boundaries between protocol adapters, business logic, external APIs, cache, configuration, and monitoring. The core rule: tool handlers should be thin adapters — they validate protocol input, call application code, and format protocol output. They should not contain API fetching, cache policy, metrics aggregation, or business orchestration.

## Tool Design Principles

### Use-Case Orientation (Not API Mapping)

Design tools around user workflows, not 1:1 REST endpoint mirrors.

```typescript
// ❌ BAD: CRUD mapping — LLM must chain 5 calls for one intent
getUser(), listUsers(), updateUser(), deleteUser(), createTicket()

// ✅ GOOD: Workflow-oriented — one tool per intent
searchCustomerContext({ query }),     // find + enrich in one call
summarizeProjectStatus({ projectId }), // aggregate multiple APIs
createSupportEscalation({ ticket, priority, assignee })
```

**Why**: Each tool call costs tokens and latency. Fewer, richer tools = better AI performance. Workflow-oriented tools encode common user intent: search and enrich in one tool, aggregate upstream APIs, keep destructive operations explicit, and avoid exposing every internal endpoint.

### Context Minimization

Never dump raw API responses into tool output. Normalize, filter, and compress.

```typescript
// ❌ BAD: Raw API response (thousands of tokens of irrelevant data)
return { content: [{ type: "text", text: JSON.stringify(rawGithubApiResponse) }] };

// ✅ GOOD: Curated for LLM consumption
return { content: [{ type: "text", text: JSON.stringify({
  name: pkg.name, version: pkg.version,
  downloads: pkg.downloads, description: pkg.description
}) }] };
```

**Why**: Smaller responses = fewer tokens = faster + cheaper + better LLM reasoning. Apply minimization at every boundary: repository fetches complete data, service selects needed fields, tool formats the smallest useful representation.

### Domain-Prefixed Naming (Microsoft Fabric pattern)

Prefix tools by domain for discoverability in large servers:

```
docs_best-practices
onelake_list_workspaces
storage_get_blob
core_create-item
```

Use `domain_action_subject` names when one server exposes multiple product areas. Small servers can use simple `verb_noun` names.

### Resource Annotations for Context Optimization

```typescript
{
  uri: "package:///react/versions",
  name: "React versions",
  annotations: {
    audience: ["assistant"],    // Only for LLM, not displayed to user
    priority: 0.3,              // Low priority — include only if relevant
    lastModified: "2026-06-09T10:00:00Z"  // Cache invalidation hint
  }
}
```

Annotations help clients decide what to include, when to refresh, and whether content is user-facing or assistant-facing.

## MCP Tool Architecture Patterns

### Layered Architecture (From Clean Architecture / Hexagonal)

Separate concerns into distinct layers:

```
┌─────────────────────────────────────────────┐
│              MCP Handler Layer               │  Tool definitions, schemas, routing
├─────────────────────────────────────────────┤
│              Service Layer                   │  Business logic, orchestration
├─────────────────────────────────────────────┤
│              Repository Layer                │  Data fetching, API clients
├─────────────────────────────────────────────┤
│              Infrastructure Layer            │  Cache, DB, HTTP client, config
└─────────────────────────────────────────────┘
```

```typescript
// ❌ Flat: everything in the handler
server.setRequestHandler(CallToolRequestSchema, async (req) => {
  const resp = await fetch(`https://api.example.com/${req.params.arguments.id}`);
  const data = await resp.json();
  const filtered = data.items.filter(i => i.active);
  return { content: [{ type: "text", text: JSON.stringify(filtered) }] };
});

// ✅ Layered: handler delegates to services
// handler.ts
server.setRequestHandler(CallToolRequestSchema, async (req) => {
  const result = await packageService.getDetail(req.params.arguments);
  return { content: [{ type: "text", text: JSON.stringify(result) }] };
});

// service.ts
class PackageService {
  async getDetail(args: { name: string }) {
    const raw = await this.repo.fetchPackage(args.name);
    return this.formatPackage(raw);
  }
}

// repository.ts
class PackageRepository {
  async fetchPackage(name: string) {
    return this.cache.getOrFetch(name, () =>
      this.http.get(`/packages/${name}`)
    );
  }
}
```

**Why**: Testable in isolation, swappable implementations, clear data flow.

Layer responsibilities: handlers own protocol schemas and response shape; services own use-case orchestration; repositories own API and database access; infrastructure owns HTTP client, cache, DB, config, and logging.

### Middleware Chain (From Express / Koa)

Compose cross-cutting concerns as a pipeline:

```typescript
type ToolMiddleware = (
  name: string,
  args: Record<string, unknown>,
  next: () => Promise<ToolResult>
) => Promise<ToolResult>;

// Logging middleware
const logging: ToolMiddleware = async (name, args, next) => {
  const start = Date.now();
  try {
    const result = await next();
    console.error(`[OK] ${name} ${Date.now() - start}ms`);
    return result;
  } catch (err) {
    console.error(`[FAIL] ${name} ${Date.now() - start}ms ${err}`);
    throw err;
  }
};

// Cache middleware
const cache: ToolMiddleware = async (name, args, next) => {
  const key = `${name}:${JSON.stringify(args)}`;
  const cached = cacheStore.get(key);
  if (cached) return cached;
  const result = await next();
  cacheStore.set(key, result, TTL[name] ?? 3600);
  return result;
};

// Compose
const pipeline = [logging, cache, rateLimiter];
async function executeWithMiddleware(name: string, args: Record<string, unknown>) {
  let index = 0;
  const next = async (): Promise<ToolResult> => {
    if (index < pipeline.length) return pipeline[index++](name, args, next);
    return executeTool(name, args);
  };
  return next();
}
```

**Why**: Each concern (logging, caching, auth) is isolated, composable, and testable independently.

Typical middleware order: request ID and logging, authentication, input normalization, rate limiting, cache lookup, tool execution, metrics and error recording. Keep middleware generic; one-tool-only code belongs in that tool's service.

### Registry Pattern (From VS Code Extensions)

Decouple tool definition from registration:

```typescript
interface ToolDefinition {
  name: string;
  description: string;
  inputSchema: object;
  handler: (args: any) => Promise<ToolResult>;
}

class ToolRegistry {
  private tools = new Map<string, ToolDefinition>();

  register(tool: ToolDefinition) {
    this.tools.set(tool.name, tool);
  }

  list(): ToolDefinition[] {
    return Array.from(this.tools.values());
  }

  async call(name: string, args: any): Promise<ToolResult> {
    const tool = this.tools.get(name);
    if (!tool) throw new Error(`Unknown tool: ${name}`);
    return tool.handler(args);
  }
}

const registry = new ToolRegistry();
registry.register(searchTool);
registry.register(detailTool);
registry.register(compareTool);
```

**Why**: Tools can be added/removed without touching core server code. Use a registry when many tools exist across domains, tools are conditionally enabled, dynamic registration is needed at runtime, or tests need one tool without the full server.

## Resource & Prompt Design

### Resource URI Design (From REST / RDF)

Design URIs that are predictable and hierarchical:

```
package:///react                    → Package overview
package:///react/versions           → Version list
package:///react/versions/18.2.0    → Specific version
category:///web-framework           → Category listing
stats:///downloads/react/weekly     → Download stats
```

**Principles**: noun-based paths, not verbs; hierarchical parent → child; one scheme per domain; support list with optional URI templates.

```typescript
server.setRequestHandler(ListResourcesRequestSchema, async () => ({
  resources: Object.keys(packageCache).map(name => ({
    uri: `package:///${name}`,
    name: `${name} overview`,
    mimeType: "application/json"
  }))
}));

server.setRequestHandler(ReadResourceRequestSchema, async (req) => {
  const { uri } = req.params;
  const parsed = parseResourceUri(uri);
  const data = await service.getOverview(parsed.name);
  return { contents: [{ uri, mimeType: "application/json", text: JSON.stringify(data) }] };
});
```

Keep URIs stable (changing them is breaking). Use URIs for identity and hierarchy, not serialized JSON. Use resources for readable data and tools for actions.

### Prompt Template Design (From System Prompt Engineering)

```typescript
server.setRequestHandler(ListPromptsRequestSchema, async () => ({
  prompts: [{
    name: "compare_packages",
    description: "Compare two or more npm packages side-by-side",
    arguments: [
      { name: "packages", description: "Comma-separated package names", required: true },
      { name: "criteria", description: "Comparison criteria: downloads, bundle, quality", required: false }
    ]
  }]
}));

server.setRequestHandler(GetPromptRequestSchema, async (req) => {
  const { name, arguments: args } = req.params;
  if (name === "compare_packages") {
    return {
      messages: [{
        role: "user",
        content: {
          type: "text",
          text: `Compare these npm packages: ${args?.packages}.
                 Focus on: ${args?.criteria ?? "downloads, bundle size, quality"}.
                 Use the compare_packages tool to get structured data,
                 then present a comparison table.`
        }
      }]
    };
  }
});
```

**Why**: Prompts provide reusable workflows; AI doesn't have to discover the right tool sequence. Good prompt templates state the user-facing goal, identify the expected tool sequence, mention output format when important, and keep arguments explicit.

## Observability & Monitoring (From OpenTelemetry / Datadog)

### Structured Logging

```typescript
// ❌ Unstructured: hard to parse
console.error("Got error for react");

// ✅ Structured: machine-parseable, filterable
console.error(JSON.stringify({
  level: "error",
  tool: "get_package_detail",
  package: "react",
  error: "NOT_FOUND",
  duration_ms: 120,
  cache_hit: false,
  timestamp: new Date().toISOString()
}));
```

Log to `stderr` for stdio transports. Include request IDs. Never log API keys, tokens, or sensitive user data. Useful fields: `level`, `event`, `tool`, `duration_ms`, `cache_hit`, `error_category`, `retryable`, `timestamp`.

### Metrics Collection

```typescript
interface ServerMetrics {
  toolCallCount: Record<string, number>;
  toolCallDuration: Record<string, number[]>;
  toolErrorCount: Record<string, number>;
  cacheHitRate: number;
  cacheSize: number;
  apiCallCount: Record<string, number>;
  apiRateLimitHits: number;
  lastRefreshTime: number;
  refreshSuccessRate: number;
}

const metrics: ServerMetrics = { toolCallCount: {}, toolCallDuration: {}, toolErrorCount: {},
  cacheHitRate: 0, cacheSize: 0, apiCallCount: {}, apiRateLimitHits: 0,
  lastRefreshTime: 0, refreshSuccessRate: 1 };

server.setRequestHandler(CallToolRequestSchema, async (req) => {
  const start = Date.now();
  const toolName = req.params.name;
  metrics.toolCallCount[toolName] = (metrics.toolCallCount[toolName] ?? 0) + 1;
  try {
    const result = await executeTool(toolName, req.params.arguments);
    (metrics.toolCallDuration[toolName] ??= []).push(Date.now() - start);
    return result;
  } catch (err) {
    metrics.toolErrorCount[toolName] = (metrics.toolErrorCount[toolName] ?? 0) + 1;
    throw err;
  }
});
```

Track which tools are slow, which fail most often, which upstream APIs hit rate limits, whether cache is helping, and whether background refresh finishes within its interval.

### Health Check Endpoint

```typescript
function getHealthStatus() {
  return {
    status: "ok" as const,
    uptime: process.uptime(),
    cacheSize: cache.size,
    lastRefresh: lastRefreshTimestamp,
    apiConnectivity: { npmRegistry: lastNpmPingOk, bundlephobia: lastBundlPingOk },
    metrics: { errorRate: totalErrors / totalCalls, avgLatencyMs: avgLatency }
  };
}
```

Health should distinguish `ok`, `degraded` (partial upstream failure, cache fallback available), and `down`. For stdio servers, expose as a diagnostic tool or local script. For HTTP deployments, expose an endpoint for orchestrators.

## Configuration Management (From 12-Factor / dotenv)

### Environment-Based Configuration

```typescript
interface ServerConfig {
  npmRegistryUrl: string;
  apiKey: string;
  cacheTtlSeconds: number;
  maxCacheSize: number;
  batchSize: number;
  batchDelayMs: number;
  refreshIntervalMs: number;
  logLevel: "debug" | "info" | "error";
}

function loadConfig(): ServerConfig {
  return {
    npmRegistryUrl: process.env.NPM_REGISTRY_URL ?? "https://registry.npmjs.org",
    apiKey: process.env.API_KEY ?? "",
    cacheTtlSeconds: Number(process.env.CACHE_TTL) || 3600,
    maxCacheSize: Number(process.env.MAX_CACHE_SIZE) || 1000,
    batchSize: Number(process.env.BATCH_SIZE) || 15,
    batchDelayMs: Number(process.env.BATCH_DELAY_MS) || 500,
    refreshIntervalMs: Number(process.env.REFRESH_INTERVAL) || 3600000,
    logLevel: (process.env.LOG_LEVEL as ServerConfig["logLevel"]) ?? "info",
  };
}

const config = loadConfig();
if (!config.apiKey) {
  console.error("FATAL: API_KEY environment variable is required");
  process.exit(1);
}
```

Fail fast for missing required credentials. Validate numeric ranges. Keep secrets out of logs and README. Document every environment variable.

## Tool Composition (From Unix Pipes / Function Composition)

Design tools that compose well:

```
search_packages("react")  →  get_package_detail("react")
                               compare_packages(["react", "vue", "svelte"])
                               get_bundle_size("react")
```

**Principles**:

- **Output as Input**: One tool's output type matches another's input.
- **Atomic Tools**: Each tool does one thing well (Unix philosophy).
- **Composite Workflows**: Use prompts to chain tools.

```typescript
// Atomic tools
{ name: "search_packages",   description: "Search by keyword" }
{ name: "get_package_detail", description: "Get detail for one package" }
{ name: "compare_packages",   description: "Compare multiple packages" }

// Composite prompt
{ name: "evaluate_package", description: "Full evaluation: search → detail → compare → recommendation" }
```

Design composable output intentionally: return canonical identifiers that other tools accept, keep field names stable, include enough summary for the next decision, and use prompts for multi-step workflows instead of mega-tools.

## Pagination & Large Data (From REST API Pagination)

### Handling Large Result Sets

```typescript
interface PaginatedResult<T> {
  items: T[];
  nextCursor?: string;
  hasMore: boolean;
  totalCount: number;
}

// Tool with pagination
{
  name: "search_packages",
  inputSchema: {
    type: "object",
    properties: {
      keyword: { type: "string" },
      limit: { type: "number", default: 20, description: "Items per page (max 100)" },
      cursor: { type: "string", description: "Pagination cursor from previous result" }
    },
    required: ["keyword"]
  }
}

async function searchPackages(args: { keyword: string; limit?: number; cursor?: string }) {
  const limit = Math.min(args.limit ?? 20, 100);
  const offset = args.cursor ? decodeCursor(args.cursor) : 0;
  const results = await repo.search(args.keyword, { limit: limit + 1, offset });

  const hasMore = results.length > limit;
  const items = hasMore ? results.slice(0, -1) : results;

  return {
    items,
    nextCursor: hasMore ? encodeCursor(offset + limit) : undefined,
    hasMore,
    totalCount: await repo.searchCount(args.keyword)
  };
}
```

**Why**: Prevents overwhelming AI context with huge responses. Default to small pages (10-25 items), enforce maximum limits, use opaque cursors over raw offsets, include `hasMore`, include `totalCount` only when cheap and accurate, and sort deterministically to avoid duplicates across pages.

## Recommended Project Structure

Based on production patterns from Microsoft Azure MCP and community templates:

```
src/
├── index.ts                    # Server entry, transport selection
├── config/
│   └── server-config.ts        # Env vars, validation, defaults
├── mcp/
│   ├── tools/                  # Tool definitions (thin adapters)
│   │   ├── search.tool.ts
│   │   └── detail.tool.ts
│   ├── resources/              # Resource definitions
│   │   └── package.resource.ts
│   └── prompts/                # Prompt templates
│       └── compare.prompt.ts
├── controllers/                # Business use cases
│   └── package.controller.ts
├── services/                   # External API clients
│   ├── npm-registry.service.ts
│   └── bundlephobia.service.ts
├── middleware/                  # Cross-cutting concerns
│   ├── cache.middleware.ts
│   └── logging.middleware.ts
└── utils/
    ├── error.util.ts
    └── format.util.ts
```

**Rule**: Tool handlers call controllers, controllers call services. Never put API logic in a tool handler.

Suggested ownership: `index.ts` creates server and connects transport; `config/` parses env vars; `mcp/tools/` defines schemas and handlers; `mcp/resources/` lists/reads resources; `mcp/prompts/` renders prompt templates; `controllers/` orchestrates use cases; `services/` calls external APIs; `middleware/` wraps logging, auth, cache; `utils/` holds pure helpers.

## Architecture Checklist

Before calling a server production-ready:

- Tool names match user workflows, not internal endpoint names.
- Tool outputs are minimized and structured for LLM consumption.
- Handlers are thin protocol adapters; business logic is testable without MCP transport.
- Cross-cutting concerns are middleware, not duplicated in every handler.
- Tool registration is decoupled from tool definition.
- Resource URIs are stable, hierarchical, and documented.
- Prompt templates describe repeatable workflows.
- Logs are structured and written outside protocol output.
- Metrics expose latency, errors, cache behavior, and refresh health.
- Config comes from environment variables and fails fast for required values.
- Large result sets use cursor-based pagination.
- Project structure makes ownership and dependency direction obvious.