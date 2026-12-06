import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "boolean-prop-combinations-create-ambiguous-ui-modes",
  "name": "Boolean Prop Combinations Create Ambiguous UI Modes",
  "summary": "A reusable UI component mixes numerous partially overlapping behavior flags, allowing unsupported mode combinations and deeply branched rendering logic.",
  "source": "ai",
  "category": "MNT",
  "areas": [
    "frontend"
  ],
  "architectureStyles": [],
  "languages": [
    "typescript",
    "javascript"
  ],
  "frameworks": [
    "react"
  ],
  "runtimes": [
    "browser"
  ],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Props such as isEditing, isForwarding and isThread express multiple independent modes in one API. Call sites may combine mutually exclusive flags; code must handle combinations that do not correspond to valid product states.",
  "consequences": "Subtle variant regressions and ambiguous tests become more likely when new modes are added; reviewers cannot tell which actions or permissions a particular combination implies.",
  "detection": "Inspect component callers and conditional branches; identify contradictory combinations, mode-specific actions, and cases that require multiple booleans to select one intent. Do not equate a couple of independent presentation flags with a mode explosion.",
  "recommendations": "Model mutually exclusive modes as a discriminated union or explicit composed variants with shared primitives; make invalid combinations unrepresentable. Test supported variants and retain a migration path for callers.",
  "exceptions": "A small component with genuinely orthogonal, independent booleans may remain clearer than a hierarchy of wrappers.",
  "supportingPublications": [
    "vercel-agent-skill-composition-patterns"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "vercel-labs/agent-skills",
  "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
  "sourcePaths": [
    "skills/composition-patterns/rules/architecture-avoid-boolean-props.md",
    "skills/composition-patterns/rules/patterns-explicit-variants.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
