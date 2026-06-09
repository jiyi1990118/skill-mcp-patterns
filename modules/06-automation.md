---
name: Background Automation
description: "Phase 5: implementing auto-refresh with prewarming, data cleanup routines, and server-initiated notifications for data changes."
read_when:
- Data goes stale
- Implementing background data refresh
- Adding data cleanup routines
- Notifying clients of data changes
---

## Overview

Background automation keeps MCP server data fresh without waiting for a user request. It covers scheduled refresh, startup prewarming, retention-based cleanup, and server-initiated notifications that tell clients when resources or tool lists change.

Read this when:
- Cached rankings, search indexes, or resources become stale.
- You need background refresh without blocking tool calls.
- Storage grows because old cache rows are never removed.
- Clients should learn about updated resources without polling.

## Auto-Refresh Implementation

Use background refresh for expensive or frequently requested data: trending lists, rankings, category indexes, package metadata snapshots, model lists, or aggregated metrics.

```typescript
const REFRESH_INTERVAL_MS = Number(process.env.REFRESH_INTERVAL_MS) || 60 * 60 * 1000;

let refreshInProgress = false;
let lastRefreshAt: Date | undefined;

async function refreshData() {
  if (refreshInProgress) return;
  refreshInProgress = true;

  try {
    await refreshTrendingPackages();
    await refreshCategoryIndexes();
    await refreshQualityScores();
    lastRefreshAt = new Date();
  } catch (error) {
    console.error(JSON.stringify({
      level: "error",
      event: "background_refresh_failed",
      error: String(error),
      timestamp: new Date().toISOString(),
    }));
  } finally {
    refreshInProgress = false;
  }
}

// Periodic refresh.
setInterval(() => {
  refreshData().catch(console.error);
}, REFRESH_INTERVAL_MS);

// Initial prewarming: populate cache soon after startup.
refreshData().catch(console.error);
```

Keep refresh non-blocking. Tool handlers should serve cached data or perform targeted live fetches while refresh runs in the background. Guard against overlapping runs because `setInterval` does not wait for the previous promise to finish.

### Refresh Guidelines

- Use environment variables for intervals; avoid hardcoded production timing.
- Track `lastRefreshAt`, refresh duration, success count, and failure count.
- Use batch + delay when refreshing many external API records.
- Prefer `Promise.allSettled()` for partial success; one failed item should not abort the full refresh.
- Add a `forceRefresh` tool parameter only for admin or explicit user workflows.

## Data Cleanup

Cleanup prevents unbounded database, cache, and log growth. Define retention by data type, not a single global TTL.

| Data type | Example retention | Cleanup rule |
|-----------|-------------------|--------------|
| Search result cache | 30-60 minutes | Delete expired keyword result rows. |
| Package detail cache | 1-24 hours | Delete or refresh rows older than TTL. |
| Trend snapshots | 7-30 days | Keep enough history for trend deltas. |
| Error statistics | 7-14 days | Aggregate before deleting raw events. |
| Progress/job records | 1-7 days | Delete completed jobs after audit window. |

```typescript
async function cleanupStaleData(now = Date.now()) {
  await db.deleteExpiredCacheEntries(now);
  await db.deleteTrendSnapshotsOlderThan(daysAgo(30));
  await db.deleteCompletedJobsOlderThan(daysAgo(7));
  await db.compactIfNeeded();
}

setInterval(() => {
  cleanupStaleData().catch(console.error);
}, 6 * 60 * 60 * 1000);
```

Cleanup should be idempotent and safe to run repeatedly. Log counts deleted by type so retention bugs are visible before they become data loss incidents.

## Server-Initiated Notifications

Notify clients after background work changes resources or available tools. This avoids client polling and improves UX when cached resources update.

```typescript
async function refreshTrendingResource() {
  const changed = await refreshTrendingPackages();

  if (changed) {
    await server.notification({
      method: "notifications/resources/updated",
      params: { uri: "stats:///trending" },
    });
  }
}
```

Use `notifications/resources/updated` when resource content changes but the URI remains stable:

- `package:///react`
- `category:///web-framework`
- `stats:///downloads/react/weekly`
- `stats:///trending`

Use `notifications/tools/list_changed` when dynamic registration adds, removes, or changes tools:

```typescript
async function registerGeneratedTool(tool: ToolDefinition) {
  registry.register(tool);

  await server.notification({
    method: "notifications/tools/list_changed",
  });
}
```

Only notify after a successful state change. If refresh fetches identical data, skip the notification to avoid client churn.

## Auto-Refresh With Change Notification

A production refresh flow should combine fetching, change detection, persistence, cleanup, and notification:

```typescript
async function runBackgroundMaintenance() {
  const changes = await refreshDataAndReturnChangedUris();
  await cleanupStaleData();

  for (const uri of changes) {
    await server.notification({
      method: "notifications/resources/updated",
      params: { uri },
    });
  }
}
```

This pattern keeps data fresh, storage bounded, and clients informed while preserving fast tool responses.

## See Also

- [Performance Optimization](03-performance.md) — Batch + delay pattern for refresh cycles
- [Testing Strategy](11-testing.md) — Verifying automation reliability with tests
