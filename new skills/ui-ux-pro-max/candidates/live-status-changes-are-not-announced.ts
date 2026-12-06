import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Candidate only; not registered for import. */
const candidate = {
  slug: "live-status-changes-are-not-announced",
  name: "Dynamic Status Updates Are Invisible to Screen Readers",
  summary: "Important asynchronous counts, validation outcomes or task statuses change visually without a perceivable announcement to assistive-technology users.",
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
  problem: "Client-side components may update a badge, toast or inline label while focus remains elsewhere. Unless the update is in an appropriate status or live region, screen readers may not announce it. Announcing every animation tick is the opposite problem: noisy, repetitive output obscures relevant changes.",
  consequences: "Users may not know that a message sent, a search returned zero results, a save failed or a background task completed; repeated retries can duplicate actions or erode trust.",
  detection: "Locate async status components, notification counters and state transitions that do not move focus. With a screen reader, trigger each update and record what is announced while focus stays on the current control. Check whether announcements include context such as '3 unread messages' rather than an isolated number and whether multiple live regions emit duplicates.",
  remediation: "Use one appropriately prioritized status/aria-live region or native accessibility announcement with complete, brief phrases; mark updates atomic only where needed and avoid stealing focus for routine notifications. Test success, failure and repeated updates without announcement spam.",
  exceptions: "Static text, purely decorative counts and updates that are already conveyed in the currently focused control may not need a separate announcement. Interruptive alerts should be reserved for genuine urgency.",
  supportingPublications: ["ui-ux-pro-max-skill-ui-ux-pro-max","ui-ux-pro-max-skill-ui-styling"],
  reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'nextlevelbuilder/ui-ux-pro-max-skill',
  commit: '10c940056cce709c05df020b40e7113d62b3a30e',
  sourcePaths: [".claude/skills/ui-ux-pro-max/SKILL.md",".claude/skills/ui-ux-pro-max/references/quick-reference.md",".claude/skills/ui-styling/SKILL.md"],
  status: 'awaiting-editorial-review',
} as const;

export default candidate;
