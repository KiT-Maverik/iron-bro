import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "feature-flag-update-replaces-unrelated-targeting-rules",
  "name": "Feature Flag Update Replaces Unrelated Targeting Rules",
  "summary": "Automation changes one Flagship rollout or rule using an operation that silently replaces the flag's entire existing rule set.",
  "source": "ai",
  "category": "CRS",
  "areas": [
    "ci-cd",
    "tooling"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Certain Flagship CLI operations, including rollout, split and updating with a rule option, replace all existing rules rather than patching a single condition. Automation built on an assumption of additive updates can erase earlier targeting, exclusions or kill-switch behavior. The finding depends on the actual command semantics at the installed version.",
  "consequences": "Customers may receive incorrect variants, test cohorts may be reset and safety conditions can be removed during a routine rollout. A forced noninteractive deployment can spread the mistake without prompting.",
  "detection": "Inspect CI/scripts for Flagship rule updates and identify commands and their replace-versus-append semantics using the target CLI version. Read the current rule set and compare it with the planned post-change rules. Test the operation against a disposable flag with multiple ordered rules; confirm which rules survive.",
  "remediation": "Use a precise append/update/delete rule operation when only one rule should change, or intentionally replace the full rule set after preserving and reviewing all existing conditions. Add a preflight diff and a post-update readback/rollback plan for production rollout automation.",
  "exceptions": "An approved wholesale replacement or initial creation of an empty rule set is legitimate; rule changes that explicitly preserve all prior conditions are not affected.",
  "supportingPublications": [
    "cloudflare-skill-flagship"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "cloudflare/skills",
  "commit": "47dfc2ce969bf62acf8bc231198ade4bb02712e0",
  "sourcePaths": [
    "skills/flagship/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
