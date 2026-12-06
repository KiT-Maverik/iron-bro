import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Candidate only; not registered for import. */
const candidate = {
  slug: "long-content-breaks-responsive-layout",
  name: "Unbreakable Content Overflows Responsive Layouts",
  summary: "Long user content, URLs or fixed-width components force a responsive interface beyond the available viewport or clip essential information.",
  source: 'ai',
  category: "UXP",
  areas: ["frontend","mobile"],
  architectureStyles: [],
  languages: [],
  frameworks: [],
  runtimes: [],
  ecosystems: [],
  tools: [],
  agentEnvironments: [],
  problem: "A design tested with short fixture strings can fail when an unbroken token, a non-shrinking flex child, an excessively wide table or a fixed-pixel container prevents reflow. Horizontal page overflow may appear only at narrow widths or when text is enlarged; applying word-break: break-all indiscriminately can damage readable prose.",
  consequences: "Users on small screens or at high zoom can lose buttons and labels offscreen, need two-dimensional scrolling for ordinary content, or be unable to complete a form. Hidden controls may still be focusable, creating confusing interactions.",
  detection: "Identify fixed widths, min-widths, flex/grid child sizing, nowrap and overflow:hidden around dynamic text. Test supported narrow viewports, landscape, 200–400% zoom where applicable, and long URLs, translated strings and user-generated values. Inspect scrollWidth versus clientWidth and confirm which element actually causes clipping rather than assuming any horizontal scroll is a defect.",
  remediation: "Use shrinkable flex/grid children (for example min-width:0), wrap tokens appropriately, responsive container bounds and overflow handling suited to semantic content; make data tables deliberately scrollable when appropriate. Retest with long strings, zoom and keyboard navigation, ensuring nothing actionable is cut off.",
  exceptions: "Horizontal panning is intentional for maps, timelines and wide data tables when their controls and labels remain usable. Do not force character-by-character wrapping of normal prose to eliminate a justified local scroll region.",
  supportingPublications: ["ui-ux-pro-max-skill-ui-ux-pro-max","ui-ux-pro-max-skill-ui-styling"],
  reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'nextlevelbuilder/ui-ux-pro-max-skill',
  commit: '10c940056cce709c05df020b40e7113d62b3a30e',
  sourcePaths: [".claude/skills/ui-ux-pro-max/SKILL.md",".claude/skills/ui-ux-pro-max/references/quick-reference.md",".claude/skills/ui-styling/SKILL.md"],
  status: 'awaiting-editorial-review',
} as const;

export default candidate;
