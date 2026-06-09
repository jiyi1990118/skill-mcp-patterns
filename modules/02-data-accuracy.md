---
name: Data Accuracy
description: "Phase 1: replacing estimates with real API data, identifying hardcoded values, verifying data integrity, and hybrid caching architecture."
read_when:
  - Data doesn't match official sources
  - Finding hardcoded or estimated values in API
  - Setting up multi-layer caching
  - Verifying data integrity
---

## Overview

This module covers the first phase of MCP server optimization: making sure data is accurate, sourced from real systems, and verified against official references. It also explains hybrid architecture and multi-layer caching patterns that preserve accuracy while keeping responses fast.

Read this when:
- Data does not match official sources
- Finding hardcoded, estimated, fake, or placeholder values in an API
- Replacing calculated estimates with real upstream data
- Setting up multi-layer caching
- Verifying data integrity across edge cases

## Goal

Ensure all returned data is accurate, traceable, and not estimated unless explicitly labeled as an estimate.

Data accuracy work usually takes 4-8 hours for a focused MCP server, depending on the number of tools and upstream APIs involved.

## Identify Estimated or Hardcoded Data

Start by finding data that is invented, derived from weak assumptions, or frozen in code.

Look for patterns such as:
- Calculations that inflate or extrapolate totals, such as `total = weekly * 10`
- Hardcoded quality or popularity values, such as `quality: 0.8` or `popularity: 0.7`
- Fake, fixture, placeholder, or demo data exposed through production tools
- Static arrays that claim to represent live rankings, trends, or package metadata
- Comments such as `TODO`, `mock`, `temporary`, `placeholder`, or `estimate`

When you find estimated data, decide whether it should be removed, replaced with a real source, or clearly labeled as estimated.

## Replace Estimates with Real Data Sources

Prefer official or authoritative APIs for user-visible data.

Examples of better data sources:
- Package metadata from the official npm registry
- Download counts from official download-stat APIs
- Quality scores from an authoritative search or package-analysis API
- Historical data from a source designed for trend calculations

Replacement guidelines:
- Fetch live data for detail and search results when freshness matters
- Use cached data for rankings or expensive aggregate views
- Store source metadata where useful, such as timestamp, origin API, or refresh time
- Avoid silently mixing real values and estimates in the same field

## Verify Data Integrity

After replacing estimates, verify that results match official sources.

Checks to perform:
- Compare tool output with official API responses
- Confirm calculations are mathematically reasonable
- Test new packages with little or no history
- Test missing, deprecated, renamed, or unpublished packages
- Confirm null, unknown, or unavailable fields are represented consistently
- Check that cached data is refreshed before it becomes misleading

## Hybrid Architecture Pattern

Combine real-time API calls with intelligent caching.

Use real-time calls for:
- Search queries
- Detail queries
- Data where freshness is more important than speed

Use cached data for:
- Rankings
- Trends
- Expensive aggregate views
- Data that many users request repeatedly

Use auto-refresh for:
- Background updates that keep cache data fresh
- Reducing user-visible latency without serving stale data indefinitely

A practical architecture often uses real-time detail lookups alongside cached ranking and trend datasets.

## Multi-Layer Caching Pattern

Use different cache layers and TTLs for different freshness requirements.

Example TTL strategy:
- API response cache: 1 hour to reduce repeated upstream calls
- Database cache: 30 minutes to balance freshness and performance
- Registry selection cache: 6 hours for infrastructure-level decisions

Guidelines:
- Match TTL to data volatility
- Use shorter TTLs for frequently changing data
- Use longer TTLs for infrastructure or low-volatility metadata
- Invalidate cache entries when upstream data is known to change
- Make stale or unavailable cache states visible in logs

## Completion Criteria

Data accuracy work is complete when:
- Hardcoded or estimated production values have been removed or explicitly labeled
- Tool output can be traced to real upstream data sources
- Outputs have been compared against official references
- Edge cases are handled without misleading values
- Caching preserves freshness expectations for each data type

## See Also

- [Performance Optimization](03-performance.md) — Cache TTL strategies and parallel processing
- [Reliability](05-reliability.md) — Data validation at system boundaries
