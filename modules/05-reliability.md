---
name: Reliability Enhancement
description: "Phase 4: retry logic with exponential backoff, rate limiting, error handling with statistics, graceful degradation, security validation, and standardized error response design."
read_when:
- Adding retry logic
- Implementing rate limiting
- Standardizing error responses
- Graceful degradation strategies
- Security validation for API keys and input sanitization
---

## Overview

This module covers production-readiness for MCP servers: retry logic, rate limiting, standardized errors, error statistics, graceful degradation, and security validation. Use it when a server works in ideal conditions but needs to behave predictably under failures, upstream limits, partial outages, or invalid input.

Read this when:
- Adding retry logic with exponential backoff
- Implementing rate limiting
- Standardizing error responses
- Tracking error statistics
- Designing graceful degradation strategies
- Validating API keys and sanitizing input

## Goal

Make the server production-ready by handling failures safely, consistently, and observably.

Reliability enhancement usually takes 4-8 hours for a focused MCP server, depending on the number of upstream APIs and failure modes involved.

## Retry Logic with Exponential Backoff

Transient upstream failures should be retried. Permanent failures should not.

```typescript
async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  retries: number = 3,
  delay: number = 1000
): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (retries === 0) throw error;
    await new Promise(resolve => setTimeout(resolve, delay));
    return retryWithBackoff(fn, retries - 1, delay * 2);
  }
}
```

Use retries for:
- Network timeouts
- Temporary upstream errors
- Retryable rate-limit responses with a clear retry window

Avoid retries for:
- Invalid input
- Not found responses
- Authentication failures
- Permission errors

## Rate Limiting

Protect both upstream APIs and your own server from excessive load.

Recommended techniques:
- Batch processing to avoid API throttling
- Delays between batches
- Respect for documented upstream limits
- Conservative default concurrency
- Separate limits for expensive and inexpensive operations

Rate limiting should prevent avoidable failures rather than simply reacting after an upstream API rejects requests.

## Error Handling and Statistics

Categorize errors so the server, AI client, and user can respond appropriately.

Track:
- Success count
- Failure count
- Error category
- Upstream status code where safe
- Retry attempts
- Degraded-mode usage

Log useful debugging information, but do not leak secrets, internal paths, or sensitive request details.

## Graceful Degradation

A production MCP server should return useful partial results when possible.

Strategies:
- Provide fallback data when live data is unavailable
- Continue processing other items after one item fails
- Return partial results with clear warnings
- Prefer stale-but-labeled cache data over complete failure when appropriate
- Make degraded mode explicit in response text or structured output

Do not hide degraded data as if it were fresh and complete.

## Security Validation

Reliability includes preventing unsafe inputs and secret exposure.

### API Keys

Store API keys in environment variables, never in source code.

### Input Sanitization

Validate all tool parameters before using them.

```typescript
if (!keyword || keyword.length > 200) {
  throw new Error("Invalid keyword");
}
```

### Abuse Protection

Use rate limiting to protect the server from excessive requests or expensive operations.

### Safe Error Messages

Error messages should not leak:
- API keys
- Internal filesystem paths
- Private URLs
- Raw upstream credentials
- Sensitive request payloads

## Standardized Error Responses

Use a small error taxonomy so clients can decide whether to retry, wait, or inform the user.

```typescript
type ErrorCategory =
  | "VALIDATION_ERROR"     // Invalid input from client
  | "NOT_FOUND"            // Requested resource does not exist
  | "RATE_LIMITED"         // External API rate limit hit
  | "UPSTREAM_ERROR"       // External API returned error
  | "TIMEOUT"              // Operation timed out
  | "INTERNAL_ERROR";      // Unexpected server error

interface McpError {
  category: ErrorCategory;
  message: string;          // Human-readable, safe to show
  detail?: string;          // Additional context for debugging
  retryable: boolean;       // Can the client retry?
  retryAfterMs?: number;    // Suggested retry delay
}

function formatError(error: McpError): ToolResult {
  const retryHint = error.retryable
    ? ` (retry in ${error.retryAfterMs ?? 1000}ms)`
    : "";

  return {
    content: [{
      type: "text",
      text: `${error.category}: ${error.message}${retryHint}`
    }],
    isError: true
  };
}
```

Example usage:

```typescript
catch (err: any) {
  if (err.response?.status === 404) {
    return formatError({
      category: "NOT_FOUND",
      message: `Package "${name}" not found`,
      retryable: false
    });
  }

  if (err.response?.status === 429) {
    return formatError({
      category: "RATE_LIMITED",
      message: "API rate limit reached",
      retryable: true,
      retryAfterMs: 5000
    });
  }
}
```

Consistent errors help the AI decide whether to retry, wait, switch strategy, or report the issue to the user.

## Error Statistics Pattern

Track and report errors for debugging and production monitoring.

```typescript
let successCount = 0;
let failCount = 0;

try {
  // Processing
  successCount++;
} catch (err: any) {
  failCount++;
  const errorType = err.response?.status === 404 ? "NOT_FOUND" : "NETWORK_ERROR";
  console.error(`[${errorType}] Failed: ${err.message}`);
}

console.error(`Completed: ${successCount} succeeded, ${failCount} failed`);
```

Use error statistics to identify upstream instability, bad inputs, missing coverage, or concurrency levels that are too aggressive.

## Completion Criteria

Reliability work is complete when:
- Retry behavior is limited to retryable failures
- Rate limiting protects upstream APIs and the server
- Errors use a consistent response shape with `isError: true`
- Partial failures degrade gracefully where possible
- Error statistics are logged without exposing secrets
- API keys and tool inputs are validated safely
