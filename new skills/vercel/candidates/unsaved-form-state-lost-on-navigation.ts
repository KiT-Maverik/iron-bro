import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "unsaved-form-state-lost-on-navigation",
  "name": "Unsaved Form Input Discarded Before Persistence",
  "summary": "A form discards meaningful draft edits during navigation or before an asynchronous save has been confirmed, leaving data unrecoverable on failure.",
  "source": "ai",
  "category": "UXP",
  "areas": [
    "frontend",
    "mobile"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "A form may keep important edits only in transient component state. Route changes, sheet dismissal, or a save handler that clears input before the backend confirms persistence can destroy the draft after network failure or rejected validation. A durable offline queue or explicit discard has a different contract.",
  "consequences": "Users may lose important work and need to reenter it, or mistakenly believe an uncommitted change was saved. Repeated attempts can also duplicate writes without pending-state safeguards.",
  "detection": "Trace draft state, navigation, form dismissal and async save handlers. Test navigation away, a delayed save, offline failure, 4xx validation and repeated submission. Check whether data remains available until actual persistence or explicit discard; distinguish durable queued offline writes. Test closing dirty sheets/editors and mobile backgrounding against the last persisted draft; distinguish disposable inputs and reliable autosave.",
  "recommendations": "Consider recoverable drafts and guarded navigation for meaningful unsaved edits. Retaining input through failed saves, reporting a retryable error and handling pending submissions can protect users. Where optimistic updates are suitable, check rollback and idempotency; verify behavior on affected platforms.",
  "exceptions": "Intentionally disposable input, reliable autosave, a confirmed durable offline queue or explicit user-approved discard may reasonably use different interaction patterns.",
  "supportingPublications": [
    "vercel-agent-skill-web-design-guidelines",
    "expo-skill-fetching",
    "expo-skill-native",
    "ui-ux-pro-max-skill-ui-ux-pro-max"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "vercel-labs/agent-skills",
  "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
  "sourcePaths": [
    "skills/web-design-guidelines/references/command.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
