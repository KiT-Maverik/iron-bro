import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Candidate only; not registered for import. */
const candidate = {
  slug: "nonessential-motion-ignores-reduced-motion-setting",
  name: "Nonessential Interface Motion Ignores Reduced-Motion Preference",
  summary: "Nonessential parallax, autoplay motion or large transitions continue unabated despite the user's reduced-motion accessibility setting.",
  source: 'ai',
  category: "ALY",
  areas: ["frontend","mobile"],
  architectureStyles: [],
  languages: [],
  frameworks: [],
  runtimes: [],
  ecosystems: [],
  tools: [],
  agentEnvironments: [],
  problem: "CSS animations, canvas transitions, scroll-driven effects and native animation libraries may run independently of prefers-reduced-motion or the platform's equivalent setting. Removing a CSS transition alone can miss JavaScript animation loops and automatically moving carousels.",
  consequences: "Users sensitive to vestibular motion can experience discomfort or abandon the task. Animation may also delay access to actionable content when a user specifically requested less motion.",
  detection: "Search for CSS keyframes, transitions, autoplay components, GSAP/timeline calls and native animation settings. Toggle the platform reduced-motion preference and compare behavior for scrolling, navigation, modals, charts and autoplay. Determine whether the motion is essential to understanding the task and whether static content stays usable when animation is removed.",
  remediation: "Provide a reduced-motion execution path that suppresses or significantly simplifies nonessential movement, including JS loops and automatic scroll. Maintain visible end states and functionality without waiting for animation-end callbacks. Test both motion modes and interrupted transitions.",
  exceptions: "Essential animations that convey otherwise unavailable information may need an equivalent accessible alternative rather than complete removal. Small functional changes without motion sensitivity impact may be permitted under applicable criteria.",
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
