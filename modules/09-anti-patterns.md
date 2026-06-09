---
name: Anti-Patterns
description: "16 common MCP development mistakes: over-caching, no rate limiting, serial processing, hardcoded data, missing retry logic, poor tool naming, deprecated APIs, raw API dumps, and more."
read_when:
- Debugging slow MCP server
- Avoiding common MCP mistakes
- Code review checklist
- Identifying premature optimization
---

## Overview

Anti-patterns are recurring MCP server mistakes that cause stale data, slow responses, brittle behavior, poor AI tool use, or future compatibility problems. This module lists the 16 common pitfalls to check during implementation, debugging, and review.

Read this when:
- An MCP server is slow, stale, inaccurate, or unreliable.
- You are reviewing a server before production release.
- Tool calls waste tokens or require too many chained calls.
- You need a checklist for common MCP design mistakes.

### ❌ Pitfall 1: Over-Caching
**Problem**: Setting cache TTL too high (e.g., 24 hours for trending data)  
**Impact**: Users see stale data, trending packages from yesterday  
**Solution**: Match cache TTL to data change frequency (30min for rankings, 1h for details)

### ❌ Pitfall 2: No Rate Limiting
**Problem**: Fetching 100 packages in parallel without delays  
**Impact**: API returns 429 errors, server becomes unreliable  
**Solution**: Batch processing (15 items/batch) + 500ms delays between batches

### ❌ Pitfall 3: Serial Processing
**Problem**: `for (item of items) { await fetch(item); }`  
**Impact**: 100 items × 200ms = 20 seconds  
**Solution**: `Promise.allSettled()` with batch size limits

### ❌ Pitfall 4: Hardcoded Data
**Problem**: `downloads = weeklyDownloads * 10` (estimated monthly)  
**Impact**: Inaccurate data destroys user trust  
**Solution**: Fetch real data from official APIs

### ❌ Pitfall 5: No Retry Logic
**Problem**: Single API call fails → entire operation fails  
**Impact**: Brittle server, poor user experience  
**Solution**: Exponential backoff retry (3 attempts, 1s → 2s → 4s)

### ❌ Pitfall 6: Missing Error Statistics
**Problem**: Logs show errors but no counts or categorization  
**Impact**: Can't measure success rate or identify patterns  
**Solution**: Track `successCount` and `failCount` by error type (404 vs network)

### ❌ Pitfall 7: Ignoring Data Validation
**Problem**: Assuming API always returns valid data  
**Impact**: Null reference errors, corrupt database entries  
**Solution**: Validate at system boundaries (API responses, user input)

### ❌ Pitfall 8: Premature Optimization
**Problem**: Adding complex caching before measuring bottlenecks  
**Impact**: Wasted time on wrong problems  
**Solution**: Profile first, optimize bottlenecks, measure improvements

### ❌ Pitfall 9: Poor Tool Naming
**Problem**: Vague names like `search`, `get`, `fetch`  
**Impact**: AI can't distinguish between tools, wrong tool invoked  
**Solution**: Use `verb_noun` format: `search_packages`, `get_package_detail`

### ❌ Pitfall 10: Missing Input Validation
**Problem**: No validation on tool parameters  
**Impact**: Server crashes on invalid input, poor user experience  
**Solution**: Validate all parameters before processing

### ❌ Pitfall 11: Incomplete JSON Schema
**Problem**: Missing descriptions or default values in schema  
**Impact**: AI doesn't understand how to use the tool properly  
**Solution**: Add clear descriptions and defaults for all parameters

### ❌ Pitfall 12: Using Deprecated Capabilities
**Problem**: Declaring `logging` or `sampling` capabilities in new servers  
**Impact**: Broken in future SDK versions, wasted implementation effort  
**Solution**: Use stderr/OpenTelemetry for logging; call LLM APIs directly for sampling

### ❌ Pitfall 13: Raw API Dump in Output
**Problem**: `JSON.stringify(rawApiResponse)` without filtering  
**Impact**: Wastes tokens, degrades LLM reasoning  
**Solution**: Normalize, summarize, and return only relevant fields

### ❌ Pitfall 14: 1:1 API-Endpoint Tool Mapping
**Problem**: Exposing CRUD endpoints as individual tools  
**Impact**: LLM chains 5+ calls for one user intent  
**Solution**: Design workflow-oriented tools that aggregate intent

### ❌ Pitfall 15: No Server Instructions
**Problem**: No `instructions` field in server initialization  
**Impact**: LLM doesn't know tool relationships, sequence, or constraints  
**Solution**: Add 3-5 sentence instructions describing purpose, flow, and rules

### ❌ Pitfall 16: Missing Context Minimization
**Problem**: Returning too much data in tool output  
**Impact**: Context window fills with irrelevant details  
**Solution**: Return the smallest useful representation; filter before sending
