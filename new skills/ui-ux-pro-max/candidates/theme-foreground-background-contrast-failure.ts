import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Candidate only; not registered for import. */
const candidate = {
  slug: "theme-foreground-background-contrast-failure",
  name: "Foreground Text Becomes Unreadable in Supported Theme",
  summary: "A supported color theme produces foreground/background combinations with insufficient contrast for legible text or operable controls.",
  source: 'ai',
  category: "ALY",
  areas: ["frontend","mobile"],
  architectureStyles: [],
  languages: [],
  frameworks: [],
  runtimes: ["browser"],
  ecosystems: [],
  tools: [],
  agentEnvironments: [],
  problem: "A palette tested on a single static surface can fail when text overlays cards, scrims, hover states, gradients or dark-mode components. Muted token names are not evidence of adequate contrast, and semi-transparent layers can change the composited color unexpectedly.",
  consequences: "Low-vision users may be unable to read labels, field hints or error states; important controls may effectively disappear. Theme switching can introduce regressions even when the default light theme was accessible.",
  detection: "Identify the computed foreground and composited background for text and essential control boundaries in every supported theme/state. Measure applicable WCAG contrast ratios (commonly 4.5:1 normal text, 3:1 large text and applicable non-text criteria), accounting for disabled/inactive exceptions. Sample modals, toasts, overlays and dark-mode surfaces with a checker.",
  remediation: "Adjust semantic foreground/surface tokens or overlay composition rather than patching many individual components. Re-measure the resulting states in each supported theme and viewport, then verify with visual inspection at increased text size.",
  exceptions: "Logos, purely decorative imagery and genuinely inactive controls have different criteria. Do not demand 4.5:1 for every border, or treat an arbitrary brand color as an accessibility failure without measuring a relevant foreground/background pair.",
  supportingPublications: ["ui-ux-pro-max-skill-ui-ux-pro-max","ui-ux-pro-max-skill-ui-styling"],
  reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'nextlevelbuilder/ui-ux-pro-max-skill',
  commit: '10c940056cce709c05df020b40e7113d62b3a30e',
  sourcePaths: [".claude/skills/ui-ux-pro-max/SKILL.md",".claude/skills/ui-ux-pro-max/references/quick-reference.md",".claude/skills/ui-ux-pro-max/references/pro-rules.md",".claude/skills/ui-styling/SKILL.md"],
  status: 'awaiting-editorial-review',
} as const;

export default candidate;
