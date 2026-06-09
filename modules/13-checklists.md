---
name: Checklists & Troubleshooting
description: "Success metrics, troubleshooting guide for common issues (rate limiting, stale data, slow performance, inaccurate data), and completion checklist for production readiness."
read_when:
- Measuring MCP server performance
- Troubleshooting rate limits
- Diagnosing stale data issues
- Production readiness checklist
- Verifying optimization completion
---

# Checklists & Troubleshooting

Use this module to measure success, diagnose failures, and verify production readiness.

## Success Metrics

### Performance

| Metric | Target |
|---|---:|
| Response time p90 | < 2s |
| Response time p99 | < 5s |
| Throughput | 100+ requests/hour |
| Cache hit ratio | > 80% ranking/trending |
| Parallel speedup | 10x+ faster than serial |

```typescript
const start = Date.now();
try { return await executeTool(name, args); }
finally { metrics.observe("tool.duration_ms", Date.now() - start, { tool: name }); }
```

### Reliability

| Metric | Target |
|---|---:|
| Error rate | < 5% |
| Retry success rate | > 80% |
| Rate limit events | 0 standard tests |
| Background refresh success | > 95% |
| Tool crash rate | 0 |

Track: `VALIDATION_ERROR`, `NOT_FOUND`, `RATE_LIMITED`, `UPSTREAM_ERROR`, `TIMEOUT`, `INTERNAL_ERROR`.

### Data Quality

| Metric | Target |
|---|---:|
| Accuracy | 100% official-source match |
| Freshness | Inside TTL window |
| Coverage | Major use cases supported |
| Completeness | < 5% missing data |
| Estimates | 0 hardcoded values |

### Development

Build has 0 TypeScript errors, functional tests pass, Inspector validates tools, documentation is current, SemVer is updated, and no secrets appear in code or logs.

## Troubleshooting

### Rate Limiting

**Problem:** 429 errors or upstream throttling.

**Symptoms:** Frequent 429 logs, intermittent tool failures, parallel batch failures.

**Root Cause:** Too many requests without batching, delay, cache, or backoff.

**Solutions:** Batch with fixed concurrency, delay between batches, exponential backoff with jitter, respect `Retry-After`, cache stable responses, schedule refresh off-peak.

```typescript
for (let i = 0; i < items.length; i += 15) {
  await Promise.allSettled(items.slice(i, i + 15).map(processItem));
  if (i + 15 < items.length) await delay(500);
}
```

**Verify:** Force refresh with zero uncontrolled 429s.

### Stale Data

**Problem:** Outdated packages, rankings, or metadata.

**Symptoms:** Yesterday's trending, off download counts, new items missing.

**Root Cause:** TTL too high, refresh failing, or cache layers inconsistent.

**Solutions:** Use shorter TTLs, add `forceRefresh`, refresh hourly, store `lastUpdated`, invalidate all layers on update.

Recommended TTLs: trending 30min, detail 1h, registry 1-6h, static categories 24h.

**Verify:** Compare sampled output to official sources after refresh.

### Slow Performance

**Problem:** Tools exceed 5 seconds.

**Symptoms:** Timeouts, high latency logs, linear scaling with item count.

**Root Cause:** Serial processing, missing cache, inefficient queries, or huge responses.

**Solutions:** Bounded parallel batches, multi-layer cache, database indexes, smaller normalized responses, pagination, precomputed rankings.

```typescript
console.time("search_packages");
const result = await searchPackages(args);
console.timeEnd("search_packages");
```

**Verify:** p90 <2s and p99 <5s.

### Inaccurate Data

**Problem:** Output does not match official sources.

**Symptoms:** Counts off by orders of magnitude, constant scores, missing metadata.

**Root Cause:** Hardcoded estimates or placeholders instead of authoritative APIs.

**Solutions:** Replace estimates with official APIs, store source/timestamp, validate upstream responses, add integrity checks, test new/deprecated/missing resources.

```typescript
if (downloads < 0 || !Number.isFinite(downloads)) throw new Error(`Invalid downloads: ${name}`);
```

**Verify:** Sample 20 records; confirm exact match or documented transformation.

## Optimization Completion Checklist

### Phase

- [ ] Phase 1: Hardcoded/estimated data replaced.
- [ ] Phase 1: Data integrity checks added.
- [ ] Phase 1: Samples match official sources.
- [ ] Phase 2: Parallel processing with batch limits.
- [ ] Phase 2: Multi-layer cache and TTLs.
- [ ] Phase 2: p90/p99 measured.
- [ ] Phase 3: Coverage meets user needs.
- [ ] Phase 3: Categorization/filtering complete.
- [ ] Phase 4: Retry with exponential backoff.
- [ ] Phase 4: Rate limiting with batch/delay/jitter.
- [ ] Phase 4: Error stats by category.
- [ ] Phase 5: Auto-refresh and cleanup.
- [ ] Phase 6: Docs complete and version bumped.

### Architecture

- [ ] Handler, service, repository layers separated.
- [ ] Middleware for logging, cache, auth, rate limits.
- [ ] Tool registry decouples startup.
- [ ] Clear verb-noun or domain-prefixed tools.
- [ ] Schemas include descriptions, defaults, bounds.
- [ ] Resource URIs use consistent schemes.
- [ ] Error responses use stable categories.

### Observability

- [ ] Structured logs.
- [ ] Per-tool counts and latency.
- [ ] Cache hit ratio and size.
- [ ] Upstream API 429 count.
- [ ] Health check with dependencies.
- [ ] Environment-based config.
- [ ] Progress reporting for long operations.

### Code Quality

- [ ] `npm run build` passes.
- [ ] `npm test` passes.
- [ ] Inspector tools/list and calls pass.
- [ ] TypeScript strict where practical.
- [ ] Expected errors return `isError: true`.
- [ ] API calls have timeouts.
- [ ] Inputs validated.
- [ ] Fuzz tests cover adversarial input.
- [ ] No secrets in logs or output.

### Documentation

- [ ] README: install, config, Claude Desktop setup.
- [ ] README: tool list and examples.
- [ ] Troubleshooting documented.
- [ ] Architecture decisions documented.
- [ ] Known limitations documented.
- [ ] Changelog updated.

### Publishing

- [ ] Version updated in package metadata.
- [ ] Version updated in SKILL.md.
- [ ] Git tree clean except intended changes.
- [ ] Clear commit message.
- [ ] Version tag created.
- [ ] npm published if public.
- [ ] Remote pushed if configured.

### Production Readiness

- [ ] Tested in Claude Desktop.
- [ ] Tested with Inspector UI + CLI.
- [ ] Load tested expensive tools.
- [ ] Edge cases handled gracefully.
- [ ] Auth enabled for remote servers.
- [ ] Sessions isolated by user/tenant.
- [ ] API keys environment-managed.
- [ ] Reproducible Docker/runtime deployment.

## Release Decision

Release only when data is accurate, performance meets targets, rate limits are respected, errors are safe, tests pass, real client integration works, and docs match behavior.