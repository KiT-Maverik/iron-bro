import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "code-review-suggestions-applied-without-contract-verification",
  "name": "Code Review Suggestions Applied Without Contract Verification",
  "summary": "An autonomous code-review remediation changes an existing implementation solely to match reviewer advice without checking the project's actual callers, compatibility requirements, and tests.",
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
  "problem": "A reviewer can misread the intended contract, overlook a consumer, or recommend a generalized feature that the codebase does not need. An agent that unconditionally applies a suggestion may delete supported behavior or add unnecessary infrastructure. The detectable problem is an unverified change that contradicts a project contract, not courteous acceptance of feedback in itself.",
  "consequences": "Public API behavior, supported platform versions, integration flows, or established invariants can regress. Unnecessary abstractions add maintenance and configuration overhead, while the review thread can misleadingly report an issue as resolved.",
  "detection": "Choose a review-driven change and read the original comment, changed code, referenced caller paths, tests, and any relevant compatibility or product contract. Identify the claimed defect and test it against the codebase before and after the change. Check whether the suggested path is used and whether the change violates a documented requirement or observed consumer. Report only demonstrable mismatches; reviewer disagreement alone is not a defect.",
  "recommendations": "Review suggestions can be evaluated against existing consumers, documented constraints and observed behavior before adoption. Depending on the finding, a contract-preserving alternative, a deliberately approved scope change, or rejecting an unnecessary abstraction may be more appropriate than an unverified literal implementation. Behavioral regression evidence can help preserve whichever contract is accepted.",
  "exceptions": "A clear, verified reviewer finding may warrant an immediate small fix; no extra debate or formal analysis artifact is needed when evidence is already available. Explicitly approved breaking changes and deliberate scope reductions are not violations.",
  "supportingPublications": [
    "superpowers-skill-receiving-code-review",
    "superpowers-skill-requesting-code-review"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "obra/superpowers",
  "commit": "22f0b463e7a5e579904dd6211a520321035526f7",
  "sourcePaths": [
    "skills/receiving-code-review/SKILL.md",
    "skills/requesting-code-review/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
