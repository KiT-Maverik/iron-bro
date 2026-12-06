import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Candidate only; not registered for import. */
const candidate = {
  slug: "charts-without-accessible-data-equivalent",
  name: "Charts Hide Their Data From Nonvisual Users",
  summary: "An information-bearing chart is only a visual canvas or SVG with no usable textual description or accessible access to its underlying values.",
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
  problem: "Bars, lines and point positions communicate trends visually, but canvas rendering and many chart components expose neither meaningful structure nor individual values to assistive technology. A generic 'chart' aria-label is not a substitute when users must inspect exact figures or compare series.",
  consequences: "Screen-reader users cannot answer the same analytical questions as sighted users and may miss material changes in dashboard data; inaccessible reports can lead to decisions made without complete evidence.",
  detection: "Identify chart libraries and canvas/SVG renderers on data screens. Inspect accessibility trees and attempt to retrieve the chart's title, units, key insight and relevant data values without vision or a mouse. Check whether an adjacent accessible table or structured text summary stays synchronized with filters and selected series.",
  remediation: "Provide a descriptive chart name and a concise text summary; where precise values matter, expose an equivalent accessible data table or structured list. Keep table/summary updates tied to the chart's data and filters, and test with screen readers and keyboard.",
  exceptions: "Purely decorative sparklines beside already complete textual metrics do not need duplicated data tables. An existing equivalent accessible report may satisfy the requirement when discoverable and synchronized.",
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
