import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Candidate only; not registered for import. */
const candidate = {
  slug: "unsaved-editor-state-discarded-without-warning",
  name: "Unsaved Form Changes Discarded Without Warning",
  summary: "Navigating away, closing a sheet or dismissing a long editor silently destroys user edits that have not been saved.",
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
  problem: "Navigation and dismiss handlers may close a component or reset client state without checking whether values differ from the last persisted snapshot. Browser reload and mobile app backgrounding can add further paths where substantial input is lost; a global 'always warn' prompt is also undesirable.",
  consequences: "Users may lose minutes of work or important corrections, repeat data entry, or believe a draft was saved when it was not.",
  detection: "Inspect form dirty-state tracking, close/back/cancel handlers, route transitions and autosave completion. Modify multiple fields, then test navigation, backdrop click, Escape, browser back and app lifecycle where applicable. Observe whether a meaningful warning or recovery mechanism appears only when changes truly remain unsaved.",
  remediation: "Track unsaved modifications against the last committed state, provide save/discard/cancel choices for risky exits or reliable draft autosave with recovery, and handle pending-save races. Verify clean forms dismiss silently, dirty forms preserve or consciously discard changes, and saved state is not misclassified as dirty.",
  exceptions: "Ephemeral search filters, intentionally disposable scratch inputs and editors with robust immediate persistence may not need exit confirmation. Do not warn when nothing has changed.",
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
