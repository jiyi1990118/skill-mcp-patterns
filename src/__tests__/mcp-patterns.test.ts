import { describe, it, expect } from "vitest";

// --- Schema validation example ---
function createSearchSchema() {
  return {
    keyword: { type: "string", minLength: 1, maxLength: 200, description: "Search keyword" },
    limit: { type: "number", min: 1, max: 100, default: 20, description: "Max results" },
  };
}

describe("Tool Schema Validation", () => {
  it("validates required keyword field", () => {
    const schema = createSearchSchema();
    expect(schema.keyword.description).toBe("Search keyword");
    expect(schema.keyword.minLength).toBe(1);
  });

  it("enforces limit bounds", () => {
    const schema = createSearchSchema();
    expect(schema.limit.max).toBe(100);
    expect(schema.limit.min).toBe(1);
  });

  it("provides default values", () => {
    const schema = createSearchSchema();
    expect(schema.limit.default).toBe(20);
  });
});

// --- Data normalization example ---
interface RawPackageData {
  name?: string;
  version?: string;
  downloads?: number;
  deprecated?: boolean;
  description?: string;
  [key: string]: unknown;
}

interface NormalizedPackage {
  name: string;
  version: string;
  downloads: number;
  isDeprecated: boolean;
}

function normalizePackage(raw: RawPackageData): NormalizedPackage {
  return {
    name: raw.name ?? "unknown",
    version: raw.version ?? "0.0.0",
    downloads: typeof raw.downloads === "number" && raw.downloads >= 0 ? raw.downloads : 0,
    isDeprecated: raw.deprecated === true,
  };
}

describe("Data Normalization", () => {
  it("normalizes valid package data", () => {
    const result = normalizePackage({ name: "react", version: "18.2.0", downloads: 25_000_000 });
    expect(result).toEqual({ name: "react", version: "18.2.0", downloads: 25_000_000, isDeprecated: false });
  });

  it("handles missing fields gracefully", () => {
    const result = normalizePackage({});
    expect(result.name).toBe("unknown");
    expect(result.version).toBe("0.0.0");
    expect(result.downloads).toBe(0);
    expect(result.isDeprecated).toBe(false);
  });

  it("clamps negative download counts", () => {
    const result = normalizePackage({ name: "pkg", downloads: -100 });
    expect(result.downloads).toBe(0);
  });

  it("marks deprecated packages", () => {
    const result = normalizePackage({ name: "old-pkg", deprecated: true });
    expect(result.isDeprecated).toBe(true);
  });
});

// --- Error categorization example ---
type ErrorCategory = "VALIDATION_ERROR" | "NOT_FOUND" | "RATE_LIMITED" | "UPSTREAM_ERROR" | "TIMEOUT" | "INTERNAL_ERROR";

interface McpError {
  category: ErrorCategory;
  message: string;
  retryable: boolean;
  retryAfterMs?: number;
}

function categorizeError(err: { response?: { status?: number }; message?: string; code?: string }): McpError {
  if (err.response?.status === 404) {
    return { category: "NOT_FOUND", message: err.message ?? "Resource not found", retryable: false };
  }
  if (err.response?.status === 429) {
    return { category: "RATE_LIMITED", message: "Rate limit exceeded", retryable: true, retryAfterMs: 5000 };
  }
  if (err.code === "ETIMEDOUT" || err.code === "ECONNABORTED") {
    return { category: "TIMEOUT", message: "Request timed out", retryable: true, retryAfterMs: 1000 };
  }
  return { category: "INTERNAL_ERROR", message: err.message ?? "Unexpected error", retryable: false };
}

describe("Error Categorization", () => {
  it("categorizes 404 as NOT_FOUND", () => {
    const err = categorizeError({ response: { status: 404 }, message: "Package 'foo' not found" });
    expect(err.category).toBe("NOT_FOUND");
    expect(err.retryable).toBe(false);
  });

  it("categorizes 429 as RATE_LIMITED (retryable)", () => {
    const err = categorizeError({ response: { status: 429 } });
    expect(err.category).toBe("RATE_LIMITED");
    expect(err.retryable).toBe(true);
    expect(err.retryAfterMs).toBe(5000);
  });

  it("categorizes timeout errors as retryable", () => {
    const err = categorizeError({ code: "ETIMEDOUT" });
    expect(err.category).toBe("TIMEOUT");
    expect(err.retryable).toBe(true);
  });

  it("categorizes unknown errors as INTERNAL_ERROR", () => {
    const err = categorizeError({ message: "Something broke" });
    expect(err.category).toBe("INTERNAL_ERROR");
    expect(err.retryable).toBe(false);
  });
});

// --- Batch processing example ---
async function processBatch<T>(
  items: T[],
  processor: (item: T) => Promise<unknown>,
  { batchSize = 15, delayMs = 500 }: { batchSize?: number; delayMs?: number } = {},
): Promise<{ success: number; fail: number }> {
  let success = 0;
  let fail = 0;

  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);
    const results = await Promise.allSettled(batch.map(processor));

    for (const r of results) {
      if (r.status === "fulfilled") success++;
      else fail++;
    }

    if (i + batchSize < items.length) {
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  return { success, fail };
}

describe("Batch Processing", () => {
  it("processes all items successfully", async () => {
    const processor = async (x: number) => x * 2;
    const result = await processBatch([1, 2, 3, 4, 5], processor, { batchSize: 2, delayMs: 10 });
    expect(result.success).toBe(5);
    expect(result.fail).toBe(0);
  });

  it("reports partial failures", async () => {
    const processor = async (x: number) => {
      if (x === 3) throw new Error("fail");
      return x;
    };
    const result = await processBatch([1, 2, 3, 4, 5], processor, { batchSize: 5, delayMs: 0 });
    expect(result.success).toBe(4);
    expect(result.fail).toBe(1);
  });
});

// --- Cache TTL strategy ---
type DataVolatility = "high" | "medium" | "low";

const TTL_MAP: Record<DataVolatility, number> = {
  high: 30 * 60 * 1000,    // 30 minutes
  medium: 60 * 60 * 1000,  // 1 hour
  low: 6 * 60 * 60 * 1000, // 6 hours
};

function getCacheTTL(volatility: DataVolatility): number {
  return TTL_MAP[volatility];
}

describe("Cache TTL Strategy", () => {
  it("returns short TTL for high-volatility data", () => {
    expect(getCacheTTL("high")).toBe(30 * 60 * 1000);
  });

  it("returns medium TTL for medium-volatility data", () => {
    expect(getCacheTTL("medium")).toBe(60 * 60 * 1000);
  });

  it("returns long TTL for low-volatility data", () => {
    expect(getCacheTTL("low")).toBe(6 * 60 * 60 * 1000);
  });
});