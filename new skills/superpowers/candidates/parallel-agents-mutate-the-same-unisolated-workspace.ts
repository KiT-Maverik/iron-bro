import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "parallel-agents-mutate-the-same-unisolated-workspace",
  "name": "Parallel Agents Mutate the Same Unisolated Workspace",
  "summary": "Independent coding agents run concurrently against the same writable branch, working tree, or shared generated state, causing changes and test observations to interfere.",
  "source": "ai",
  "category": "AIE",
  "areas": [
    "agent-workflows",
    "repository"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Parallel execution is safe only for genuinely independent domains and isolated mutable resources. When agents edit overlapping files or run destructive commands against one checkout, one agent may overwrite another's work, accidentally stage unrelated changes, or validate a tree that has changed underneath it. Separate prompts or task labels do not provide file-system isolation.",
  "consequences": "Merged outputs may omit fixes, contain conflicting edits, or be committed with no clear attribution. Tests can pass against an inconsistent intermediate state and fail later, and automated cleanup can delete another agent's temporary artifacts.",
  "detection": "Inspect orchestration definitions, workspace paths, branch assignments, session logs, and changesets for concurrently running agents. Identify whether agents share writable paths, index state, branch refs, caches, or generated output. Confirm overlap with timestamped file writes, conflicting diffs, untracked file loss, or a reproducible collision. Do not infer unsafe sharing solely because the agents use the same repository remote.",
  "recommendations": "Assign a distinct worktree/branch or isolated workspace per concurrent writer; bound each agent's allowed paths, serialize dependent tasks and shared-resource operations, and integrate changes after diff review. Use branch-aware commits and validate tests on the integrated tree. For shared caches or databases, provide separate namespaces or serialized access. Verify a parallel replay cannot clobber another task.",
  "exceptions": "Concurrent read-only analysis and deliberately serialized writing on one branch can be safe. Agents editing disjoint files may share a checkout under a robust single-writer orchestrator, but that guarantee must be real rather than assumed. Independently isolated containers pointing to the same remote repository are not by themselves unsafe.",
  "supportingPublications": [
    "superpowers-skill-dispatching-parallel-agents",
    "superpowers-skill-using-git-worktrees",
    "superpowers-skill-subagent-driven-development"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "obra/superpowers",
  "commit": "22f0b463e7a5e579904dd6211a520321035526f7",
  "sourcePaths": [
    "skills/dispatching-parallel-agents/SKILL.md",
    "skills/using-git-worktrees/SKILL.md",
    "skills/subagent-driven-development/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
