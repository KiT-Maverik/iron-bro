import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Candidate only; not registered for import. */
const candidate = {
  slug: "asynchronous-content-inserts-cause-layout-jumps",
  name: "Unreserved Asynchronous Content Causes Layout Shifts",
  summary: "Images, embeds or later-loaded UI blocks are inserted without reserving space, moving content and controls as the page loads.",
  source: 'ai',
  category: "PRF",
  areas: ["frontend"],
  architectureStyles: [],
  languages: [],
  frameworks: [],
  runtimes: ["browser"],
  ecosystems: [],
  tools: [],
  agentEnvironments: [],
  problem: "When image dimensions, ad slots, skeletons or fetched content lack predictable size, the browser lays out adjacent elements and then reflows the page after content arrives. Font swaps and progressive media loading can exacerbate the movement, especially over a slow network.",
  consequences: "Users may tap the wrong control when a late insert displaces the target, lose their reading position or perceive the page as unstable. The movement can harm Core Web Vitals layout stability and usability without increasing total resource bytes.",
  detection: "Review image width/height, aspect ratios, lazy-loaded sections, embed containers and font-loading behavior. Simulate slow networks and load with cache disabled; observe layout shifts and inspect browser performance/layout-shift entries. Attribute shifts to concrete dynamic elements and check whether movement was user-initiated.",
  remediation: "Reserve space using intrinsic image dimensions, aspect-ratio, representative skeleton bounds and stable slot sizing; choose responsive image resources without changing layout geometry. Re-measure on cold loads and at common breakpoints, and confirm that intentional user-driven expansions still behave correctly.",
  exceptions: "Layout changes directly resulting from an explicit user action may be appropriate. Intrinsically unknown content sizes may require a constrained fallback rather than a precise reservation; do not demand fixed-height containers that crop essential content.",
  supportingPublications: ["ui-ux-pro-max-skill-ui-ux-pro-max"],
  reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'nextlevelbuilder/ui-ux-pro-max-skill',
  commit: '10c940056cce709c05df020b40e7113d62b3a30e',
  sourcePaths: [".claude/skills/ui-ux-pro-max/SKILL.md",".claude/skills/ui-ux-pro-max/references/quick-reference.md"],
  status: 'awaiting-editorial-review',
} as const;

export default candidate;
