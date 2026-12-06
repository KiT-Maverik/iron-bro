import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial candidate only: this file is not imported by the live catalog. */
const candidate = {
    slug: "browser-test-selectors-invented-without-rendered-state-check",
    name: "Browser Test Selectors Invented Without Rendered-State Check",
    summary: "Generated browser automation interacts with guessed selectors or stale DOM assumptions instead of verifying what the application actually rendered for the current test state.",
    source: "ai",
    category: "TST",
    areas: [
      "tests",
      "frontend"
    ],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: ["playwright"],
    agentEnvironments: [],
    problem: "Modern web apps can render controls only after hydration, loading or state transitions. A selector inferred from the source tree or from an earlier screenshot may not match the current accessible element, may select several controls, or may point at a hidden placeholder. Tests that act on such guesses become flaky or can falsely exercise the wrong path.",
    consequences: "Browser checks fail intermittently, report false passes by clicking unrelated elements, or omit state-dependent UI behavior. Debugging cost increases because failures depend on timing and page state rather than the feature under test.",
    detection: "Inspect generated Playwright tests for unverified selectors, fixed sleeps and interaction before a meaningful ready condition. Run them under delayed network/hydration and after UI state changes. Capture rendered DOM or accessibility snapshots, verify locator uniqueness/visibility and compare the actual element interacted with the intended control.",
    recommendations: "Wait for a domain-relevant readiness condition, inspect the rendered DOM/accessibility tree when selectors are uncertain, and prefer role/label/test-id locators tied to behavior. Assert the expected precondition before action and the resulting state after it. Avoid universal networkidle waits for apps with persistent connections; use specific state-based waits and rerun under varied timing.",
    exceptions: "Stable, intentionally defined test IDs or well-maintained page-object contracts need not be rediscovered manually for every test. Static HTML with known selectors may be tested directly.",
    supportingPublications: [
      "anthropic-webapp-testing"
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'anthropics/skills',
    commit: 'c82f95bc9d46711013adb11f692bcd915f559ce0',
    sourcePaths: [
      "skills/webapp-testing/SKILL.md",
      "skills/webapp-testing/examples/element_discovery.py"
    ],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
