import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Candidate only; not registered for import. */
const candidate = {
  slug: "async-form-actions-allow-duplicate-submissions",
  name: "Pending Form Actions Allow Duplicate Submissions",
  summary: "A slow form action provides no pending state or repeat-submission guard, allowing the same transaction to be triggered more than once.",
  source: 'ai',
  category: "RLB",
  areas: ["frontend","mobile","api"],
  architectureStyles: [],
  languages: [],
  frameworks: [],
  runtimes: [],
  ecosystems: [],
  tools: [],
  agentEnvironments: [],
  problem: "An enabled submit button remains actionable while an async request is pending, or the handler does not guard reentrancy. A user who sees no acknowledgement may click repeatedly, press Enter again or retry after an ambiguous timeout. Disabling only the UI is insufficient when retries or multiple clients can still submit.",
  consequences: "Duplicate payments, messages, record creation or destructive actions can occur where the server does not deduplicate requests; even read-only actions may cause needless load and confusion.",
  detection: "Find asynchronous submit handlers and server mutation endpoints; inspect loading state, error/timeout feedback, reentrancy guards and idempotency controls. Throttle the network, double-click/press Enter and simulate a response timeout. Check server-side records for duplicated effects instead of relying only on spinner appearance.",
  remediation: "Show immediate pending feedback, guard repeated client submits while in flight and use server-enforced idempotency keys or deduplication for non-idempotent operations. Make success, failure and retry outcomes explicit, then re-test rapid submits and ambiguous network failures.",
  exceptions: "Deliberately repeatable, idempotent operations may allow consecutive requests. Do not permanently disable submission just because a form is initially invalid; users need actionable validation feedback.",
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
