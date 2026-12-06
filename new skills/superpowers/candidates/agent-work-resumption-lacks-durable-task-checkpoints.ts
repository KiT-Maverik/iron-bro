import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "agent-work-resumption-lacks-durable-task-checkpoints",
  "name": "Agent Work Resumption Lacks Durable Task Checkpoints",
  "summary": "A long-running coding workflow tracks completed tasks only in transient conversation context, so a new session repeats or skips work after context loss.",
  "source": "ai",
  "category": "AIE",
  "areas": [
    "agent-workflows",
    "agent-context",
    "repository"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Agent histories are not guaranteed to remain available across compaction, crashes, session switches, or delegation. When task identity, completed steps, commits, test results, and unresolved blockers exist only in prior messages, the resumed agent cannot distinguish finished work from pending work. Merely keeping a long chat history is not a reliable checkpoint.",
  "consequences": "Re-execution can duplicate code, collide with existing commits, rerun expensive migrations, or silently lose unaddressed findings. Skipped tasks can create incomplete features that later reviewers assume were validated.",
  "detection": "Inspect the execution workflow's task state, restart/handoff procedure, persisted progress files, commit linkage, and agent reports. Simulate a fresh agent starting with only repo and sanctioned handoff artifacts: can it identify each task's state, last verified revision, pending issue, and next safe action? Flag a concrete ambiguity, repetition, or skipped task trace; do not report merely because a project does not use a ledger with a particular name.",
  "remediation": "Persist a minimal task ledger or machine-readable checkpoint keyed to plan and task identity, with completion state, commit SHAs, tested commands/results, and open findings. On restart reconcile the checkpoint with git history and CI before dispatching new work; include a rule against redoing completed tasks. Test one interrupted-and-resumed scenario and confirm no duplicate commits or omitted steps.",
  "exceptions": "Short atomic tasks and systems with durable orchestration state, idempotent operations, or external workflow engines may not need a repository-local ledger. A checkpoint is unnecessary if restart always begins from a clean, verified snapshot by design.",
  "supportingPublications": [
    "superpowers-skill-subagent-driven-development",
    "superpowers-skill-executing-plans"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "obra/superpowers",
  "commit": "22f0b463e7a5e579904dd6211a520321035526f7",
  "sourcePaths": [
    "skills/subagent-driven-development/SKILL.md",
    "skills/executing-plans/SKILL.md",
    "skills/subagent-driven-development/references/resuming.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
