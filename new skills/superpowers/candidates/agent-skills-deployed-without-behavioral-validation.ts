import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "agent-skills-deployed-without-behavioral-validation",
  "name": "Agent Skills Deployed Without Behavioral Validation",
  "summary": "An agent skill that materially constrains coding behavior is shipped based only on prose review or syntax checks, without scenarios demonstrating that agents actually follow it.",
  "source": "ai",
  "category": "AIE",
  "areas": [
    "agent-skills",
    "prompts",
    "agent-workflows"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "A skill may be well formatted and syntactically valid while failing under deadline pressure, conflicting prompts, fresh-context handoffs, or realistic project inputs. In particular, instructions that look unambiguous to an author may lead agents to skip verification, overgeneralize applicability, or ignore exceptions. The issue is absence of behavioral evidence for a skill whose promised effect depends on agent decisions.",
  "consequences": "Downstream coding agents can repeatedly violate intended safety or quality constraints, generate faulty patches, or consume excessive time following ineffective guidance. Because the failure is in agent behavior rather than parsing, schema validators alone will not reveal it.",
  "detection": "Locate deployed SKILL.md/prompt assets and their changes, distribution version, and evaluation artifacts. Identify a concrete behavioral requirement such as requiring a failing regression test or verifying a completion claim. Check for realistic baseline, positive, counterexample, and pressure scenarios that exercise the skill with and without the instruction; inspect actual agent outcomes rather than strings matched in the document. Flag when a consequential claim has no meaningful behavioral evaluation, not merely when a specific evaluation framework is absent.",
  "remediation": "Create representative agent tasks and outcome rubrics, including ordinary use and a plausible pressure/override case. Establish baseline behavior, run the same conditions with the skill, and inspect agent actions/artifacts for compliance and false positives. Revise the skill to address observed failure modes, rerun evaluation after edits, and retain versioned results in CI or release records where feasible.",
  "exceptions": "A pure factual reference skill, internal prototype, or non-behavioral index may not require pressure tests. A mature shared evaluation harness or verified integration usage may provide equivalent evidence without a formal before/after campaign for every minor editorial edit.",
  "supportingPublications": [
    "superpowers-skill-writing-skills"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "obra/superpowers",
  "commit": "22f0b463e7a5e579904dd6211a520321035526f7",
  "sourcePaths": [
    "skills/writing-skills/SKILL.md",
    "skills/writing-skills/references/testing-skills-with-subagents.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
