import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Candidate only; not registered for import. */
const candidate = {
  slug: "essential-chip-labels-silently-truncated",
  name: "Essential Filter Labels Silently Truncated",
  summary: "Long filter chips, badges or removable selections cut off identity-bearing text with no accessible way to recover the full value.",
  source: 'ai',
  category: "UXP",
  areas: ["frontend"],
  architectureStyles: [],
  languages: [],
  frameworks: [],
  runtimes: ["browser"],
  ecosystems: [],
  tools: [],
  agentEnvironments: [],
  problem: "Narrow inline elements often use white-space:nowrap, overflow:hidden and text-overflow:ellipsis. When the label distinguishes similar filters, a truncated visible chip and a generic remove icon can make it unclear which active selection will be removed. Clamped collections can silently hide additional active filters.",
  consequences: "Users may remove the wrong criterion, misinterpret search results or fail to notice a filter that continues to restrict displayed data. Keyboard users may be unable to discover tooltip-only details that pointer users can hover.",
  detection: "Render chips with translated, long and similar-leading labels at narrow widths and high zoom. Inspect their text, accessible names, keyboard focus and disclosure of overflow counts. Determine whether all active filters can be identified and removed without guessing; distinguish a decorative badge from an interactive selection.",
  remediation: "Prefer wrapping the collection and preserving essential text. When truncation is unavoidable, provide the complete label via an accessible name and keyboard-accessible disclosure; make a '+N' overflow summary operable and identify each remove action by its target. Re-test zoom, keyboard and filter state.",
  exceptions: "Noninteractive decorative badges can truncate when the missing text is nonessential. A visible short alias may suffice if users can unambiguously distinguish each selection.",
  supportingPublications: ["ui-ux-pro-max-skill-ui-ux-pro-max"],
  reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'nextlevelbuilder/ui-ux-pro-max-skill',
  commit: '10c940056cce709c05df020b40e7113d62b3a30e',
  sourcePaths: [".claude/skills/ui-ux-pro-max/SKILL.md",".claude/skills/ui-ux-pro-max/references/quick-reference.md",".claude/skills/ui-styling/references/tailwind-responsive.md"],
  status: 'awaiting-editorial-review',
} as const;

export default candidate;
