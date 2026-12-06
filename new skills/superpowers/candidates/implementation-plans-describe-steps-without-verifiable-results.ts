import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "implementation-plans-describe-steps-without-verifiable-results",
  "name": "Implementation Plans Describe Steps Without Verifiable Results",
  "summary": "An agent execution plan lists tasks or commands but omits what output or behavior would prove each step succeeded, allowing incompatible interpretations of 'done'.",
  "source": "ai",
  "category": "AIE",
  "areas": [
    "documentation",
    "agent-workflows",
    "tests"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "A plan can prescribe 'add retries' or 'run tests' yet omit the observable retry contract, exact test command/scope, expected assertion, or failure behavior. Implementers then choose their own completion standard and report success without exercising the required effect. This differs from a handoff that omits interface names: here the evidence of correctness and task completion is underspecified.",
  "consequences": "Tasks can be marked complete despite wrong outputs, missing edge cases, or unrun verification; separate reviewers cannot reliably distinguish correct implementations from plausible substitutes. Integrating many such tasks can amplify unresolved errors.",
  "detection": "Compare a multi-step agent plan with its authoritative specification and implementation reports. For each executable task identify a concrete behavior and proof obligation: expected assertion/response, error path, test invocation, and passing evidence. Attempt to judge completion using only the plan and artifacts; flag tasks where two different outcomes would both satisfy the words yet only one satisfies the requirement. Do not demand line-by-line instructions for routine implementation choices.",
  "remediation": "Specify verifiable acceptance conditions and exact tests or validation procedures for each consequential task, including relevant edge cases and expected outputs. Keep the plan concise by referencing shared contracts instead of copying production implementations. Ensure reports record actual commands and results, and perform a fresh check that the required behavior distinguishes success from failure.",
  "exceptions": "Research spikes, investigation tasks, and high-level roadmaps may legitimately have open-ended discovery outputs. Some purely documentary tasks are validated by editorial review instead of runtime tests; the required evidence should match the artifact's nature.",
  "supportingPublications": [
    "superpowers-skill-writing-plans"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "obra/superpowers",
  "commit": "22f0b463e7a5e579904dd6211a520321035526f7",
  "sourcePaths": [
    "skills/writing-plans/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
