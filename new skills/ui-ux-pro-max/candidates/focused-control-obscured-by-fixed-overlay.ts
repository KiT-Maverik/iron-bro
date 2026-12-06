import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Candidate only; not registered for import. */
const candidate = {
  slug: "focused-control-obscured-by-fixed-overlay",
  name: "Keyboard-Focused Controls Hidden Behind Fixed UI",
  summary: "Sticky headers, banners or fixed footers conceal the currently focused control when users tab or scroll through a page.",
  source: 'ai',
  category: "ALY",
  areas: ["frontend"],
  architectureStyles: [],
  languages: [],
  frameworks: [],
  runtimes: ["browser"],
  ecosystems: [],
  tools: [],
  agentEnvironments: [],
  problem: "Fixed and sticky containers occupy visual space without contributing to normal document flow. A browser may scroll a focused input into the viewport while positioning it underneath an overlay. The element remains keyboard-focusable but the user cannot see which control is active.",
  consequences: "Keyboard users lose orientation and may trigger a hidden action; form inputs can appear unreachable in zoomed or small-height viewports. Automated screenshots at default size often miss the defect because it appears only after scrolling or zooming.",
  detection: "Locate fixed navigation, consent banners, bottom action bars and sticky panels. At supported viewport heights and at high zoom, Tab repeatedly through controls above and below them; inspect whether the focused element is obscured by author-created content. Check scrolling after validation focuses an invalid field, not only pointer navigation.",
  remediation: "Reserve real layout space for persistent overlays or apply appropriate scroll-padding/scroll-margin, focus scrolling and responsive reflow. Ensure panels cannot overlap active controls at supported viewport sizes and zoom. Recheck each focus stop with the keyboard after the change.",
  exceptions: "An overlay temporarily covering content that cannot receive focus while it is active is different; do not report purely offscreen controls that are correctly scrolled into view when focused. This is not a blanket demand to keep every element visible at once.",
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
