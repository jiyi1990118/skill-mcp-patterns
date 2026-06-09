---
name: Coverage Expansion
description: "Phase 3: expanding data sets, enhancing categorization, and ensuring test coverage for MCP tools."
read_when:
- Need more data coverage
- Enhancing tool categorization
- Verifying test coverage across tools
---

## Overview

This module covers coverage expansion for MCP servers: broadening useful data sets, improving categorization, and verifying that new coverage is tested. Use it when a tool works but feels too narrow, misses common cases, or lacks confidence across supported categories.

Read this when:
- Need more data coverage
- Expanding from a minimal dataset to a comprehensive one
- Enhancing tool categorization
- Verifying test coverage across tools
- Checking for major gaps in supported use cases

## Goal

Maximize usefulness by expanding the breadth and reliability of data exposed through MCP tools.

Coverage expansion usually takes 4-8 hours for a focused server, depending on the number of categories, datasets, and tools involved.

## Expand Data Sets

Start by identifying what users actually need from the server.

Actions:
- Research common user queries and workflows
- Increase from minimal to comprehensive coverage
- Expand representative datasets, such as moving from 15 packages to 100+ packages
- Include popular, emerging, and category-specific entries
- Ensure coverage includes edge cases, not only ideal examples

Dataset expansion should be driven by user value, not just larger numbers.

### Coverage Thresholds

Define minimum coverage targets per data type:

| Data Type | Minimum Coverage | Measurement |
|-----------|-----------------|-------------|
| Popular entries | 100% of top-50 | All top-50 items accessible |
| Common categories | 100% | Every category with 5+ representative entries |
| Search results | < 1% false negative | Spot-check known items |
| Edge cases | 80%+ | Missing data, deprecated items, empty results handled |

```typescript
interface CoverageTarget {
  category: string;
  minItems: number;
  requiredFields: string[];
}

const coverageTargets: CoverageTarget[] = [
  { category: "web-framework", minItems: 20, requiredFields: ["name", "version", "downloads"] },
  { category: "database-driver", minItems: 15, requiredFields: ["name", "version"] },
  { category: "cli-tool", minItems: 10, requiredFields: ["name", "description"] },
];

function validateCoverage(data: Record<string, unknown>[], targets: CoverageTarget[]) {
  for (const target of targets) {
    const items = data.filter((d) => d.category === target.category);
    if (items.length < target.minItems) {
      console.warn(`[coverage] ${target.category}: ${items.length}/${target.minItems} items`);
    }
    for (const field of target.requiredFields) {
      const missing = items.filter((i) => !(field in i));
      if (missing.length > 0) {
        console.warn(`[coverage] ${target.category}: ${missing.length} items missing field "${field}"`);
      }
    }
  }
}
```

## Enhance Categorization

Move from basic categories to detailed, useful groupings.

Actions:
- Replace broad categories with more specific ones where helpful
- Implement intelligent inference algorithms
- Cover all major use cases supported by the server
- Allow items to belong to multiple categories when that reflects reality
- Make category assignment explainable and testable

Good categorization helps tools return relevant results and improves recommendation quality.

### Categorization Pattern

```typescript
type Category = "web-framework" | "database" | "cli" | "testing" | "build-tool";

interface Categorizable {
  name: string;
  description: string;
  keywords: string[];
}

const CATEGORY_RULES: Record<Category, string[]> = {
  "web-framework": ["react", "vue", "angular", "express", "next", "nuxt", "svelte"],
  database: ["mysql", "postgres", "mongodb", "redis", "sqlite", "prisma"],
  cli: ["cli", "command", "terminal", "shell"],
  testing: ["jest", "vitest", "mocha", "cypress", "playwright"],
  "build-tool": ["webpack", "vite", "esbuild", "rollup", "tsc"],
};

function inferCategory(item: Categorizable): Category[] {
  const matched: Category[] = [];
  const text = `${item.name} ${item.description} ${item.keywords.join(" ")}`.toLowerCase();

  for (const [category, keywords] of Object.entries(CATEGORY_RULES)) {
    if (keywords.some((kw) => text.includes(kw))) {
      matched.push(category as Category);
    }
  }

  return matched.length > 0 ? matched : ["other"];
}

// Example usage
console.log(inferCategory({
  name: "express",
  description: "Fast, unopinionated web framework for Node.js",
  keywords: ["http", "router", "middleware"],
}));
// → ["web-framework"]
```

Use keyword-based or ML-based inference depending on data scale and accuracy requirements.

## Verify Test Coverage

As coverage expands, tests should confirm that new data remains accurate and usable.

Checks:
- Verify new data is accurate
- Check that categories are assigned correctly
- Ensure no major gaps remain in expected use cases
- Test representative examples from every category
- Test edge cases such as missing metadata, ambiguous categories, and sparse history

## Completion Criteria

Coverage work is complete when:
- The dataset is broad enough for common user workflows
- Categories are detailed enough to support useful filtering and recommendations
- Major use cases have representative data
- Tests cover expanded datasets and categories
- Known gaps are documented in code comments, tests, or issue tracking rather than hidden in behavior
