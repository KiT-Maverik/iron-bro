import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "nested-component-definition-remounts-on-parent-update",
  "name": "Nested Component Definition Remounts on Parent Update",
  "summary": "A component function is defined inside another render and then used as a JSX component type, causing React to treat it as a new type on parent updates.",
  "source": "ai",
  "category": "CRS",
  "areas": [
    "frontend"
  ],
  "architectureStyles": [],
  "languages": [
    "typescript",
    "javascript"
  ],
  "frameworks": [
    "react",
    "nextjs"
  ],
  "runtimes": [
    "browser"
  ],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Each parent render allocates a new component identity for the nested function. React reconciles the previous subtree as a different type and remounts it instead of preserving its hooks and DOM.",
  "consequences": "Input focus, child-local state, scroll position or running animations can reset on unrelated parent updates; effects run cleanup/setup unnecessarily.",
  "detection": "Inspect JSX component types declared inside rendering functions or hooks. Trigger an unrelated parent state update and observe child mounts, focus and local state; distinguish components from functions merely invoked to return elements.",
  "recommendations": "Move stable component declarations to module scope and pass required props, or render plain JSX directly when no component identity is intended. Confirm state/focus survives parent updates.",
  "exceptions": "A local function invoked as a plain render helper (not mounted as a JSX component type) does not create this remount mechanism. If a reset is intentional, use a stable child component with an explicit changing key rather than relying on accidental nested definitions.",
  "supportingPublications": [
    "vercel-agent-skill-react-best-practices"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "vercel-labs/agent-skills",
  "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
  "sourcePaths": [
    "skills/react-best-practices/rules/rerender-no-inline-components.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
