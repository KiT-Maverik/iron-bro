import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Candidate only; not registered for import. */
const candidate = {
  slug: "touch-hit-areas-too-small-for-task",
  name: "Critical Touch Controls Have Insufficient Hit Areas",
  summary: "Frequently used touch controls require unusually precise targeting because their effective hit regions are too small or collide with neighboring controls.",
  source: 'ai',
  category: "ALY",
  areas: ["mobile","frontend"],
  architectureStyles: [],
  languages: [],
  frameworks: [],
  runtimes: ["browser"],
  ecosystems: [],
  tools: [],
  agentEnvironments: [],
  problem: "Visual icons can be only 16–20 pixels wide while the tappable region matches the glyph. Even if spacing looks adequate on a desktop preview, physical finger interaction can activate the wrong adjacent action or fail at phone scale. Native iOS points, Android dp and web CSS pixels are different units with different applicable criteria.",
  consequences: "Users may repeatedly miss navigation actions or unintentionally trigger destructive controls. The impact is more severe for motor limitations, motion, small displays and dense toolbars.",
  detection: "Measure effective interactive hitboxes rather than icon drawings at representative device sizes. Compare against the platform's applicable target-size rules (e.g. common iOS 44pt, Android 48dp, WCAG 2.2 web target-size criteria with exceptions), inspect target spacing and test clustered controls by touch. Include expanded hitSlop or pseudo-element target areas in measurements.",
  remediation: "Enlarge the tappable box with padding or hit-area expansion without unnecessarily enlarging the icon; separate tightly adjacent targets and prevent overlaps. Verify screen-reader focus geometry and actual touch behavior on supported devices.",
  exceptions: "The applicable standard may allow inline text links, equivalent targets or spacing exceptions. Do not report purely decorative icons or measure visual dimensions when a compliant invisible hit region already exists.",
  supportingPublications: ["ui-ux-pro-max-skill-ui-ux-pro-max"],
  reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'nextlevelbuilder/ui-ux-pro-max-skill',
  commit: '10c940056cce709c05df020b40e7113d62b3a30e',
  sourcePaths: [".claude/skills/ui-ux-pro-max/SKILL.md",".claude/skills/ui-ux-pro-max/references/quick-reference.md",".claude/skills/ui-ux-pro-max/references/pro-rules.md"],
  status: 'awaiting-editorial-review',
} as const;

export default candidate;
