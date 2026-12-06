import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "agent-task-handoff-omits-required-interfaces-or-acceptance-tests",
  "name": "Agent Task Handoff Omits Required Interfaces or Acceptance Tests",
  "summary": "An implementation task handed to a fresh coding agent leaves essential file paths, contracts, interface signatures, or observable acceptance conditions unspecified.",
  "source": "ai",
  "category": "AIE",
  "areas": [
    "agent-workflows",
    "agent-context",
    "documentation"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "A fresh agent cannot infer project-specific decisions from another agent's private context. Instructions such as 'wire up the module' or 'add appropriate validation' without identifying the consuming interface, required values, expected failure paths, or tests permit multiple incompatible implementations. The defect is a missing decision necessary for the task's consumers, not normal freedom to choose internal implementation details.",
  "consequences": "Workers may implement mutually incompatible method names, miss required failure paths, create duplicate abstractions, or write tests that prove a different behavior. Review and integration then incur rework even though each local change appears coherent.",
  "detection": "Choose a handoff brief or plan task and follow its dependencies into adjacent tasks/specs. Enumerate outputs consumed elsewhere: method names and shapes, configuration keys, migration contracts, expected errors, critical file paths, and acceptance tests. Check whether the brief or an explicitly linked, accessible specification provides each decision. Identify a concrete ambiguity leading to two incompatible yet plausible implementations; avoid flagging ordinary low-level design freedom.",
  "remediation": "Record the missing contract at the source of truth, including exact interface signatures, field semantics, boundary cases, and tests that demonstrate acceptance. Link the brief to the authoritative versioned spec and pass only the necessary context to workers. Validate that a new agent can implement one consistent shape, and that the consuming task's tests exercise it.",
  "exceptions": "Exploratory tasks and architecture spikes may intentionally leave interfaces open. A brief can be concise if the referenced spec and types are accessible and unambiguous. Agent discretion over local algorithms, naming of private temporaries, and internal layout is legitimate.",
  "supportingPublications": [
    "superpowers-skill-writing-plans",
    "superpowers-skill-subagent-driven-development"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "obra/superpowers",
  "commit": "22f0b463e7a5e579904dd6211a520321035526f7",
  "sourcePaths": [
    "skills/writing-plans/SKILL.md",
    "skills/subagent-driven-development/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
