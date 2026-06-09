---
name: Deployment & Transport
description: "MCP server transport selection (STDIO, SSE, HTTP, Edge), Docker deployment, OAuth 2.1/PKCE authentication, session architecture, progress notifications, and serverless runtimes."
read_when:
- Choosing transport protocol
- Deploying MCP server to production
- Setting up Docker containerization
- Deploying to Cloudflare Workers or edge
- Implementing OAuth authentication
- Session management for remote servers
- Long-running operations with progress
- Server notifications
---

# Deployment & Transport

Production MCP deployment starts with the right transport, then adds packaging, auth, session isolation, and client feedback.

## Transport Selection

| Feature | STDIO | HTTP/SSE | Edge / Serverless |
|---|---|---|---|
| Best for | Claude Desktop, CLI | Remote multi-user | Global low-latency |
| Setup | Local command | HTTP server | Runtime adapter |
| Latency | Lowest | Network round trip | Low near users |
| Auth | OS-level | Token/OAuth | Provider auth |
| Multi-client | Usually single | Multiple | Many stateless |
| State | Process memory | Session store | Durable external |
| Deployment | Local package | Docker/cloud VM | Workers/Bun/Deno |

STDIO for local desktop, HTTP/SSE for remote concurrent clients.

## STDIO Transport

```typescript
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
const server = new Server({ name: "your-server", version: "1.0.0" }, { capabilities: { tools: {} } });
const transport = new StdioServerTransport();
await server.connect(transport);
```

Desktop config:

```json
{
  "mcpServers": {
    "your-server": { "command": "node", "args": ["/path/to/build/index.js"], "env": { "API_KEY": "..." } }
  }
}
```

Never log to stdout. Fail fast on missing config. Use absolute paths.

## SSE Transport

```typescript
import express from "express";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";

const app = express();
const transports = new Map<string, SSEServerTransport>();

app.get("/sse", async (req, res) => {
  const t = new SSEServerTransport("/messages", res);
  transports.set(t.sessionId, t);
  res.on("close", () => transports.delete(t.sessionId));
  await server.connect(t);
});

app.post("/messages", express.json(), async (req, res) => {
  const t = transports.get(String(req.query.sessionId ?? ""));
  if (!t) return res.status(404).send("Unknown session");
  await t.handlePostMessage(req, res);
});

app.listen(3000, "127.0.0.1");
```

Add TLS, origin validation, auth, and request limits for public servers.

## Docker

```dockerfile
FROM node:20-slim AS deps
WORKDIR /app; COPY package*.json ./; RUN npm ci

FROM node:20-slim AS build
WORKDIR /app; COPY --from=deps /app/node_modules ./node_modules; COPY . .
RUN npm run build; RUN npm prune --omit=dev

FROM node:20-slim
WORKDIR /app; ENV NODE_ENV=production
COPY --from=build /app/package*.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/build ./build
HEALTHCHECK --interval=30s --timeout=5s --retries=3 CMD node build/health.js
CMD ["node", "build/index.js"]
```

```yaml
services:
  mcp-server:
    build: .
    ports: ["3000:3000"]
    environment: { NODE_ENV: production, API_KEY: ${API_KEY} }
    healthcheck: { test: ["CMD", "node", "build/health.js"], interval: 30s }
    restart: unless-stopped
```

Secrets from environment, not images.

## Edge / Serverless

```typescript
import { EdgeFastMCP } from "fastmcp/edge";
const server = new EdgeFastMCP({ name: "edge-server", version: "1.0.0" });
server.addTool({ name: "hello", execute: () => "world" });
export default server;
```

Bun: `bun run src/index.ts`. Cold starts, ephemeral memory, durable state needed.

## OAuth 2.1 / PKCE

```typescript
const server = new FastMCP({
  name: "remote-server", version: "1.0.0",
  auth: new GoogleProvider({ baseUrl: "https://mcp.example.com", clientId: process.env.GOOGLE_CLIENT_ID!, clientSecret: process.env.GOOGLE_CLIENT_SECRET! }),
});
```

Validate `Authorization` headers, use PKCE, validate redirect URIs and `Origin`, bind sessions to user/tenant, enforce tool scopes, never leak tokens.

## Session Architecture

Sessions = who is connected. Application memory = what work is happening.

```typescript
type McpSession = { sessionId: string; userId: string; tenantId: string };
type TaskState = { taskId: string; ownerUserId: string; progress: number };
```

One user cannot read another user's task or cache. Cache by tenant when data is not global.

## Long-Running Operations

Report progress for work over 2 seconds.

```typescript
server.setRequestHandler(CallToolRequestSchema, async (req, { sendNotification }) => {
  const token = req.params._meta?.progressToken;
  for (let i = 0; i < pkgs.length; i++) {
    await analyze(pkgs[i]);
    if (token) await sendNotification({ method: "notifications/progress", params: { progressToken: token, progress: i + 1, total: pkgs.length } });
  }
  return { content: [{ type: "text", text: "Complete" }] };
});
```

Persist progress externally. Return task IDs for work outliving the request.

## Server-Initiated Notifications

```typescript
await server.notification({ method: "notifications/resources/updated", params: { uri: "stats:///trending" } });
await server.notification({ method: "notifications/tools/list_changed" });
```

Good for: resource refreshed, tools changed, tasks progressed. Coalesce high-frequency events.

## Production Gate

Right transport, TLS+auth for remote, session isolation, env-managed secrets, health checks, progress reporting, useful notifications, reproducible deployment.