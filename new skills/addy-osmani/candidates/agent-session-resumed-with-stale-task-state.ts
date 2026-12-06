import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "agent-session-resumed-with-stale-task-state",
  "name": "Coding Agent Resumes from Stale or Missing Task State",
  "summary": "A coding agent resumes work after context reset or handoff without a verified record of completed changes, current branch, decisions and remaining checks.",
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
  "problem": "A session summary is transient and may omit accepted scope, blockers, commit refs or test status. A new agent that treats stale prose as authoritative without consulting repository state can act on work that no longer exists or repeat completed steps.",
  "consequences": "Unnecessary rework, conflicting changes and unverified completion claims can occur, especially in long autonomous development chains or parallel branches.",
  "detection": "Inspect session handoff artifact, project plan, git status and automation setup. Simulate a clean-session resume and ask it to identify exact branch, completed steps, next action and outstanding tests. Cross-check claimed status against files and CI. Ignore one-turn tasks without handoff dependencies.",
  "recommendations": "Persist concise task state at safe boundaries: accepted scope, decisions, refs, done/not-done items, test commands/outcomes and blockers. Reconcile handoff with actual repo state before coding and test a fresh-context resume.",
  "exceptions": "Short self-contained sessions or robust external task systems may not require a separate handoff file. Summary length is not a defect if all needed facts can be recovered and verified.",
  "supportingPublications": [
    "addy-osmani-agent-skill-context-engineering",
    "addy-osmani-agent-skill-incremental-implementation"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "addyosmani/agent-skills",
  "commit": "57d90c8b288b6d87787e6451f24af6e095ef4488",
  "sourcePaths": [
    "skills/context-engineering/SKILL.md",
    "skills/incremental-implementation/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
