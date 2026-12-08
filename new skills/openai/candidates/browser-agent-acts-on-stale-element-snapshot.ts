import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  slug: "browser-agent-acts-on-stale-element-snapshot",
  name: "Browser Agent Acts on Stale Element Snapshot",
  summary: "A browser automation agent reuses element identifiers captured before navigation or dynamic UI changes, risking interaction with a missing or different control.",
  source: "ai",
  category: "AIE",
  areas: ["agent-workflows","tests"],
  architectureStyles: [],
  languages: [],
  frameworks: [],
  runtimes: [],
  ecosystems: [],
  tools: ["playwright"],
  agentEnvironments: ["codex"],
  problem: "Snapshot-oriented browser CLIs expose temporary element references that depend on the rendered page state. Reusing references after a route transition, form submission, asynchronous update, modal opening, or substantial rerender can target stale nodes or a different control. The defect is failure to refresh and re-identify an action target when the relevant DOM has changed, not use of snapshot IDs by itself.",
  consequences: "A test or operational agent can click the wrong button, enter values in an unintended field, report an invalid failure, or falsely conclude that a flow passed. Side-effecting actions such as submit/delete have greater stakes if target identity is not checked.",
  detection: "Inspect browser agent scripts, recorded command transcripts, or test helpers for captured snapshot references and the subsequent UI-changing operations. Reproduce the affected flow with a deliberately inserted navigation or dynamic change; compare the element role, accessible name, context, and current snapshot immediately before the action. Show a stale/mismatched reference or a reproducible unsafe action, not merely repeated use of a valid locator.",
  recommendations: "Take a new snapshot after navigations and meaningful state changes, resolve actions from current role/name or fresh element reference, and assert the intended target and visible result before continuing. Add waits for stable UI state where necessary; do not turn every action into arbitrary sleeps. Include a regression scenario with the state transition that previously invalidated the reference.",
  exceptions: "Stable semantic locators resolved afresh per action are not snapshot IDs. Reusing a verified reference while the relevant DOM has not changed is acceptable; pure inspection without side effects may have lower risk.",
  supportingPublications: ["openai-skill-playwright"],
  reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'openai/skills',
  commit: '49f948faa9258a0c61caceaf225e179651397431',
  sourcePaths: ["skills/.curated/playwright/SKILL.md","skills/.curated/playwright/references/workflows.md"],
  status: 'awaiting-editorial-review',
} as const;

export default candidate;
