---
name: Framework & Design Patterns
description: "MCP design patterns inspired by API Gateways, plugin systems, GraphQL, microservices, ETL, and RPC. Framework comparison guide for Official SDK, fastmcp, mcp-framework, mcp-ts-core, and zero-mcp."
read_when:
- Choosing an MCP framework
- Learning from similar systems' design patterns
- Understanding middleware, auth, caching patterns
- Evaluating fastmcp vs mcp-framework vs mcp-ts-core
---

## Overview

Framework and system design patterns help you choose the right MCP foundation and borrow proven ideas from adjacent architectures. This module covers six source systems for MCP design patterns and compares common TypeScript MCP framework options.

Read this when:
- You are choosing between MCP frameworks.
- You need architecture inspiration from API gateways, plugin systems, GraphQL, microservices, ETL, or RPC.
- You want to understand middleware, auth, caching, streaming, lifecycle, and schema patterns.
- You are deciding whether to optimize for control, speed, contracts, scaffolding, or minimal dependencies.

## Design Patterns from Similar Systems

MCP connects AI to external data sources. Learn from similar systems:

### From API Gateways (Kong, AWS API Gateway)
- **Request/Response Middleware**: Chain transformations before/after tool execution
- **Authentication Layer**: Validate API keys before processing
- **Rate Limiting per Client**: Track usage by tool or user
- **Request Logging**: Structured logs for debugging and analytics

### From Plugin Systems (VS Code, WordPress)
- **Capability Discovery**: Self-describe available tools via metadata
- **Lifecycle Hooks**: `onStartup`, `onShutdown`, `onToolCall`
- **Hot Reload**: Update tools without server restart (dev mode)
- **Dependency Declaration**: Specify required services or credentials

### From GraphQL
- **Schema-First Design**: Define tool schemas before implementation
- **Resolver Pattern**: Separate data fetching from business logic
- **Field-Level Caching**: Cache individual data fields, not just full responses
- **Introspection**: Tools can query server capabilities

### From Microservices
- **Circuit Breaker**: Stop calling failing external APIs temporarily
```typescript
if (failureRate > 0.5 && failureCount > 10) {
  return cachedData; // Circuit open, use fallback
}
```
- **Health Checks**: `/health` endpoint for monitoring
- **Bulkhead Pattern**: Isolate resource pools (separate limits per API)
- **Service Registry**: Dynamic tool registration

### From ETL Tools
- **Extract-Transform-Load**: Separate data fetching, processing, formatting
- **Data Quality Checks**: Validate before storing in cache
- **Incremental Updates**: Only fetch changed data
- **Idempotency**: Same request returns same result

### From RPC Frameworks (gRPC)
- **Strongly Typed Schemas**: Use JSON Schema strictly
- **Streaming**: Support long-running operations with progress updates
- **Deadline Propagation**: Timeout context through call chain
- **Metadata Headers**: Pass context (user, session) between layers

**Application to MCP**:
- Use middleware for cross-cutting concerns (logging, auth, caching)
- Implement circuit breakers for unreliable external APIs
- Add health check endpoint for monitoring
- Design schema-first before writing tool implementations
- Separate data fetching (repositories) from business logic (services)

## Framework Comparison

Choose the right foundation for your MCP server:

| Framework | Style | Best For | Transport | Auth | Testing |
|-----------|-------|----------|-----------|------|---------|
| **Official SDK** | Low-level | Full control, learning | stdio, SSE, HTTP | Manual | Inspector |
| **fastmcp** | Imperative | Quick start, HTTP APIs | stdio, SSE, HTTP, Edge | OAuth providers | `fastmcp dev` |
| **mcp-framework** | Class-based | CLI-scaffolded projects | stdio, SSE, HTTP | JWT, API key, OAuth | `mcp validate` |
| **mcp-ts-core** | Contract-first | Agent-built, production | stdio, HTTP, Edge | JWT, OAuth, scopes | Mock + fuzz |
| **zero-mcp** | Minimal | Lightweight servers | stdio, HTTP | Manual | Hooks |

**Decision guide**:
- Just starting? → **Official SDK** (learn the protocol first)
- Need OAuth + quick setup? → **fastmcp**
- Want CLI scaffolding + discovery? → **mcp-framework**
- Building for agents + need contracts? → **mcp-ts-core**
- Minimal dependencies? → **zero-mcp**
