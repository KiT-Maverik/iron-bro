import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Candidate only; not registered for import. */
const candidate = {
  slug: "status-meaning-conveyed-by-color-alone",
  name: "Status and Errors Conveyed Only by Color",
  summary: "A functional state, distinction or required action is communicated solely by hue without another recognizable cue.",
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
  problem: "Red or green borders, colored points on a chart, heatmap classes or success backgrounds can encode different meanings that disappear with altered color perception, low contrast or monochrome rendering. Color may be helpful, but it should not be the sole carrier of essential information.",
  consequences: "Users can mistake failures for successes, overlook required steps or confuse data series. The result can produce incorrect decisions or invalid submissions despite a seemingly attractive interface.",
  detection: "Review state variants, error styling, badges, legends and charts. Desaturate the UI or inspect with a color-vision simulation, then try to identify each meaningful state. Check for explicit labels, icons with explanation, shapes, patterns or text that survive without hue; distinguish decorative brand colors from functional coding.",
  remediation: "Add concise state text, explicit values, distinct patterns/shapes or suitably labeled icons while retaining color as reinforcement. Verify each actionable state without relying on the color channel and with screen readers where relevant.",
  exceptions: "Color used only for decoration, emphasis, or redundant highlighting is not a defect when the needed distinction is unambiguous through other means.",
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
