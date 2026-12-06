import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  slug: "browser-qa-signoff-skips-visible-state-coverage",
  name: "Browser QA Signoff Skips Visible State Coverage",
  summary: "A UI change is accepted after one happy-path interaction or screenshot without checking required interactive states and viewport constraints.",
  source: "ai",
  category: "TST",
  areas: ["frontend","tests"],
  architectureStyles: [],
  languages: [],
  frameworks: [],
  runtimes: [],
  ecosystems: [],
  tools: ["playwright"],
  agentEnvironments: [],
  problem: "An automated UI verification workflow often equates a passing functional event with a visually correct interface. This misses state-dependent defects such as overlays that obscure required controls, toggles that do not return to their initial state, responsive containers clipped at smaller viewports, and annotations that detach after content moves. The problem exists when required user-visible claims and meaningful states are absent from the QA checks, not when every possible screen size is untested.",
  consequences: "A feature can pass unit/e2e assertions yet ship unusable controls, hidden content, or broken visual relationships for certain states or viewports. Users encounter regressions that the signoff evidence never exercised, and later debugging must reconstruct unrecorded conditions.",
  detection: "Inventory user-visible requirements from the request, changed code, and existing UI. Map each critical action and reversible state to functional checks, visible results, and representative viewport sizes. Inspect e2e runs, screenshots, accessibility/DOM bounds, and test logs for actual coverage; reproduce a missed state or demonstrate a missing acceptance requirement. Separate viewport clipping from document overflow and check meaningful regions, not just that a screenshot exists.",
  recommendations: "Introduce a compact state-by-requirement QA checklist, test the full transition cycle for stateful controls, cover the critical end-to-end flow, and add deterministic viewport-fit and screenshot checks at representative breakpoints. Assert both behavior and rendered user-visible outcome; capture enough evidence to explain failures and re-run the same checks after fixes.",
  exceptions: "A logic-only change with no affected UI states, an intentionally fixed-size kiosk, or a documented platform-specific viewport may not need broad visual QA. Do not demand exhaustive state enumeration where risk-based representative checks suffice.",
  supportingPublications: ["openai-skill-playwright-interactive"],
  reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'openai/skills',
  commit: '49f948faa9258a0c61caceaf225e179651397431',
  sourcePaths: ["skills/.curated/playwright-interactive/SKILL.md"],
  status: 'awaiting-editorial-review',
} as const;

export default candidate;
