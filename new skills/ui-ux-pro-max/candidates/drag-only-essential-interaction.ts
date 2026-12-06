import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Candidate only; not registered for import. */
const candidate = {
  slug: "drag-only-essential-interaction",
  name: "Essential Actions Available Only Through Dragging",
  summary: "A user must drag or swipe to perform a required action, and there is no equivalent non-drag interaction.",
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
  problem: "Sorting cards, moving slider handles, rearranging timeline items or opening a pane may rely exclusively on gesture coordinates. A gesture-only handler often assumes precise pointer movement and excludes keyboard, switch-control or motor-impaired users.",
  consequences: "People unable to perform a continuous drag cannot complete tasks such as reprioritizing items or configuring a value. Accidental drags may also silently change state for touch users.",
  detection: "Identify dragstart, pointermove, swipe gesture and sortable-list handlers. For each user-visible operation, attempt to achieve the same result with a keyboard and a simple single-pointer action such as taps, buttons or select controls. Confirm that alternatives modify the same underlying state and provide clear status feedback.",
  remediation: "Expose move-up/move-down controls, explicit position selectors or suitable click/tap controls for each essential drag operation. Support keyboard semantics and announce state changes; retain drag as an enhancement. Test reorder, cancellation and persistence without dragging.",
  exceptions: "Freehand drawing and other tasks where the drag path itself is essential may not have a meaningful exact alternative; assess applicable accessibility requirements and feasible assistive equivalents. A drag enhancement is fine when the complete function is already available another way.",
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
