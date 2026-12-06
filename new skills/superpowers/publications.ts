import type { PublicationSeed } from '../../shared/db/src/schemas/publication.schema.js';

/** Source-scoped publication drafts; not registered or imported into the database. */
export const superpowersPublicationSeeds = [
  {
    "slug": "superpowers-skill-test-driven-development",
    "type": "article",
    "title": "Superpowers — Test Driven Development (Agent Skill)",
    "url": "https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/test-driven-development/SKILL.md",
    "authors": [
      "Jesse Vincent"
    ]
  },
  {
    "slug": "superpowers-skill-systematic-debugging",
    "type": "article",
    "title": "Superpowers — Systematic Debugging (Agent Skill)",
    "url": "https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/systematic-debugging/SKILL.md",
    "authors": [
      "Jesse Vincent"
    ]
  },
  {
    "slug": "superpowers-skill-verification-before-completion",
    "type": "article",
    "title": "Superpowers — Verification Before Completion (Agent Skill)",
    "url": "https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/verification-before-completion/SKILL.md",
    "authors": [
      "Jesse Vincent"
    ]
  },
  {
    "slug": "superpowers-skill-receiving-code-review",
    "type": "article",
    "title": "Superpowers — Receiving Code Review (Agent Skill)",
    "url": "https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/receiving-code-review/SKILL.md",
    "authors": [
      "Jesse Vincent"
    ]
  },
  {
    "slug": "superpowers-skill-requesting-code-review",
    "type": "article",
    "title": "Superpowers — Requesting Code Review (Agent Skill)",
    "url": "https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/requesting-code-review/SKILL.md",
    "authors": [
      "Jesse Vincent"
    ]
  },
  {
    "slug": "superpowers-skill-dispatching-parallel-agents",
    "type": "article",
    "title": "Superpowers — Dispatching Parallel Agents (Agent Skill)",
    "url": "https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/dispatching-parallel-agents/SKILL.md",
    "authors": [
      "Jesse Vincent"
    ]
  },
  {
    "slug": "superpowers-skill-using-git-worktrees",
    "type": "article",
    "title": "Superpowers — Using Git Worktrees (Agent Skill)",
    "url": "https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/using-git-worktrees/SKILL.md",
    "authors": [
      "Jesse Vincent"
    ]
  },
  {
    "slug": "superpowers-skill-subagent-driven-development",
    "type": "article",
    "title": "Superpowers — Subagent Driven Development (Agent Skill)",
    "url": "https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/subagent-driven-development/SKILL.md",
    "authors": [
      "Jesse Vincent"
    ]
  },
  {
    "slug": "superpowers-skill-writing-plans",
    "type": "article",
    "title": "Superpowers — Writing Plans (Agent Skill)",
    "url": "https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/writing-plans/SKILL.md",
    "authors": [
      "Jesse Vincent"
    ]
  },
  {
    "slug": "superpowers-skill-executing-plans",
    "type": "article",
    "title": "Superpowers — Executing Plans (Agent Skill)",
    "url": "https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/executing-plans/SKILL.md",
    "authors": [
      "Jesse Vincent"
    ]
  },
  {
    "slug": "superpowers-skill-writing-skills",
    "type": "article",
    "title": "Superpowers — Writing Skills (Agent Skill)",
    "url": "https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/writing-skills/SKILL.md",
    "authors": [
      "Jesse Vincent"
    ]
  }
] as const satisfies readonly PublicationSeed[];
