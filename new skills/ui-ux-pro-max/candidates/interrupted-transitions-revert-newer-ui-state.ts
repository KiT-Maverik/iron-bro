import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Candidate only; not registered for import. */
const candidate = {
  slug: "interrupted-transitions-revert-newer-ui-state",
  name: "Interrupted Animations Restore Outdated UI State",
  summary: "Rapid consecutive UI actions leave the visible state out of sync because an older animation or its completion callback overwrites the latest user intent.",
  source: 'ai',
  category: "CRS",
  areas: ["frontend","mobile"],
  architectureStyles: [],
  languages: [],
  frameworks: [],
  runtimes: [],
  ecosystems: [],
  tools: [],
  agentEnvironments: [],
  problem: "A collapsing panel, filter chip or dismiss animation may wait for transitionend to commit a state change. If the user toggles again before completion, the stale first callback may remove the node, restore an obsolete class or finalize the wrong selection. Visual correctness depends on animation timing instead of current state.",
  consequences: "Buttons can display the wrong selected state, panels reopen unexpectedly or the newest edit appears ignored. Intermittent behavior is difficult to reproduce with slow one-click manual testing.",
  detection: "Inspect animation-end callbacks, delayed state commits and timeline cancellation in interactive components. Rapidly toggle open/close, add/remove or select/unselect while an earlier transition is running, including reduced-motion mode where animation events differ. Compare final DOM state and accessible state to the last requested action.",
  remediation: "Make application state authoritative and update it when the action occurs; cancel or replace stale animations, guard completion callbacks with generation tokens, and explicitly set final styles from the latest state. Test fast repeated interactions and interrupted transitions across input methods.",
  exceptions: "A control may intentionally lock during a destructive, atomic operation, with clear pending feedback. Decorative animations that cannot affect state, focus or hit targets are not this failure.",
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
