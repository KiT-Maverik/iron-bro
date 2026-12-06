import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Candidate only; not registered for import. */
const candidate = {
  slug: "rtl-interface-controls-preserve-ltr-assumptions",
  name: "Right-to-Left Interfaces Retain Left-to-Right Control Semantics",
  summary: "An interface claims RTL language support while navigation, directional icons or responsive alignment still assume left-to-right reading order.",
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
  problem: "Changing dir='rtl' does not automatically fix icons with directional meaning, carousel sequencing, gesture direction, asymmetric padding or physical left/right positioning. Some graphs and timelines intentionally retain a domain-specific direction, so indiscriminate mirroring can also misrepresent data.",
  consequences: "Users of Arabic, Hebrew or other RTL locales can see back arrows pointing forward, controls ordered inconsistently with reading flow or clipped content at the wrong edge, making navigation unpredictable.",
  detection: "Identify locale/dir handling, left/right CSS properties, transform rotations and swipe handlers. Render key flows in an RTL locale, navigate by keyboard and touch, and compare back/forward behavior, breadcrumb order, selection controls and scroll starting edges. For charts and maps, verify domain-specific semantics before treating direction as a defect.",
  remediation: "Use logical CSS properties and direction-aware icons/gesture rules where semantics truly follow reading order, and preserve domain-specific nonmirrored content intentionally. Add representative RTL visual/interaction regression coverage and confirm LTR behavior still works.",
  exceptions: "Mathematical notation, some timelines, logos and directional data visualizations may intentionally retain their orientation. Lack of RTL support is a separate product requirement; report this problem only when RTL is promised or rendered.",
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
