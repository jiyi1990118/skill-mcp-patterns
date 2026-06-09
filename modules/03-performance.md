---
name: Performance Optimization
description: "Phase 2: parallel processing, intelligent caching with different TTLs, batch processing with rate limiting, and real-world performance benchmarks."
read_when:
  - Slow response times (>2s)
  - Need to parallelize serial API calls
  - Implementing batch processing with delays
  - Setting up cache TTLs based on data volatility
---

## Overview

This module covers performance optimization for MCP servers, including bottleneck analysis, parallel processing, intelligent caching, batch processing with delays, and practical benchmark targets. Use it when a server is correct but too slow for production workflows.

Read this when:
- Tool response times exceed 2 seconds
- Serial API calls should be parallelized
- Implementing batch processing with controlled delays
- Setting cache TTLs based on data volatility
- Measuring optimization impact with before-and-after metrics

## Goal

Make the server fast and efficient without sacrificing correctness or upstream API reliability.

Performance optimization usually takes 6-12 hours for a focused MCP server, depending on how much serial work, caching, and upstream IO the server performs.

## Identify Bottlenecks

Start by locating the slowest parts of each tool.

Look for:
- Serial operations that could be parallel
- Repeated API calls with the same inputs
- Missing or ineffective caches
- Slow aggregate operations
- Tools that fetch more data than they return
- Expensive work repeated across requests

Measure before changing behavior. Useful measurements include total tool latency, upstream API latency, number of upstream calls, cache hit rate, and batch completion time.

## Implement Parallel Processing

Serial processing is simple but slow when each item requires independent IO.

Before: serial processing.

```typescript
for (const item of items) {
  await processItem(item);
}
```

After: parallel processing with batching.

```typescript
const BATCH_SIZE = 15;

for (let i = 0; i < items.length; i += BATCH_SIZE) {
  const batch = items.slice(i, i + BATCH_SIZE);
  await Promise.allSettled(batch.map(processItem));

  if (i + BATCH_SIZE < items.length) {
    await delay(500);
  }
}
```

Use `Promise.allSettled` when partial results are acceptable and one failed item should not fail the entire batch.

Use `Promise.all` when every item must succeed for the operation to be useful.

## Add Intelligent Caching

Cache data according to volatility and cost.

Recommended principles:
- Use different TTLs for different data types
- Cache at multiple layers where appropriate, such as API response cache and database cache
- Implement cache invalidation strategies
- Track cache hit and miss rates
- Avoid caching errors as if they were valid data

Example TTL strategy:
- Highly volatile detail data: short TTL or real-time fetch
- Ranking and trend data: medium TTL
- Infrastructure selection or registry metadata: longer TTL

## Batch + Delay Pattern

Batching improves throughput while delays protect upstream APIs from rate limiting.

```typescript
const BATCH_SIZE = 15;
const BATCH_DELAY_MS = 500;

for (let i = 0; i < items.length; i += BATCH_SIZE) {
  const batch = items.slice(i, i + BATCH_SIZE);
  await Promise.allSettled(batch.map(process));

  if (i + BATCH_SIZE < items.length) {
    await new Promise(resolve => setTimeout(resolve, BATCH_DELAY_MS));
  }
}
```

Tune batch behavior based on:
- Upstream API rate limits
- Average response time
- Error rate under load
- Required freshness
- Expected request volume

Start conservative, then increase concurrency only after measuring error rate and latency.

## Real-World Benchmark: npm-radar Metrics

An optimized MCP server can improve coverage and speed at the same time.

Example optimization results:

| Metric | Before | After | Improvement |
|---|---:|---:|---:|
| Packages | 15 | 117 | +680% |
| Categories | 3 | 20+ | +567% |
| Data Accuracy | Estimates | Real API | 100% |
| Refresh Speed | 100+ seconds | 2-3 seconds | 97% faster |
| Error Handling | Basic try-catch | Retry + stats | Production-ready |
| Rate Limiting | None | Batch + delay | Protected |

## Completion Criteria

Performance work is complete when:
- Slow serial operations have been parallelized where safe
- Cache TTLs match data volatility
- Batch processing respects upstream limits
- Common tools respond within target latency
- Benchmarks show clear before-and-after improvement
- Error rates do not increase under optimized concurrency

## See Also

- [Data Accuracy](02-data-accuracy.md) — Hybrid caching patterns for cache TTL design
- [Reliability](05-reliability.md) — Retry logic and rate limiting for upstream API protection
