import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "database-write-and-event-publish-can-diverge",
  "name": "Database Write and Event Publication Can Diverge",
  "summary": "A service commits business state and publishes an event as separate operations without a durable way to recover from a crash between them.",
  "source": "ai",
  "category": "RLB",
  "areas": [
    "backend",
    "database",
    "data-pipelines"
  ],
  "architectureStyles": [
    "event-driven"
  ],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Writing the database then publishing to a broker leaves a gap where the commit succeeds but the message is never sent; publishing first can emit an event about a transaction that later rolls back. Simple retries cannot always determine which half completed.",
  "consequences": "Downstream consumers may miss real changes, act on noncommitted state, or permanently disagree with the primary database after process termination or network failure.",
  "detection": "Trace one business mutation through transaction commit, event construction and broker acknowledgment. Inspect crash/retry handling, deterministic event identifiers, reconciliation jobs, and delivery state. Use fault injection immediately before and after commit/publication to check whether every committed change eventually emits the intended event.",
  "remediation": "Write a transactional outbox record in the same database transaction as the business change, then relay it asynchronously with bounded retries, durable status and duplicate-safe consumers. Where a separate table is unavailable, use a durable publish-pending marker and sweeper. Test crash points, relay restart, concurrent workers and eventual delivery.",
  "exceptions": "No issue if the event is explicitly best-effort with no consistency dependency, or the platform already provides an equivalent atomic change-feed/transactional messaging guarantee. The outbox must not be adopted blindly when its operational cost exceeds the actual requirement.",
  "supportingPublications": [
    "google-skills-google-cloud-solution-event-driven-decoupling"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "google/skills",
  "commit": "7507b18716900c8487958108079091f1fd7d86c2",
  "sourcePaths": [
    "skills/cloud/google-cloud-solution-event-driven-decoupling/SKILL.md",
    "skills/cloud/google-cloud-solution-event-driven-decoupling/references/phase1-outbox-and-bulkheads-go.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
