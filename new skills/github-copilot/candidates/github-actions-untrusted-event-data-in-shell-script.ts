import type { PublishedSignalSeed } from "../../../db-migrations/types.js";

const candidate = {
  "slug": "github-actions-untrusted-event-data-in-shell-script",
  "name": "GitHub Actions Untrusted Event Data Embedded in Shell Scripts",
  "summary": "A GitHub Actions job interpolates attacker-controllable event text directly into shell or script source.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "ci-cd"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [
    "github-actions"
  ],
  "agentEnvironments": [],
  "problem": "Expressions in run or github-script bodies are replaced before their interpreter runs. PR titles, branch names, issue bodies and comments can therefore become executable syntax rather than inert data.",
  "consequences": "An external contributor may execute commands in a workflow context; severity depends on trigger, runner access and token/secrets available.",
  "detection": "Search .github/workflows for event-derived expressions inside run or github-script. Trace who controls each field and inspect token scopes. Verify with an inert crafted issue title in a test workflow. Expressions placed solely into env values are not inherently this issue.",
  "remediation": "Pass external text via env or structured inputs, then quote shell variables safely; read process.env in github-script. Add a malicious-input regression fixture and minimize workflow permissions.",
  "exceptions": "Trusted constant expressions and custom actions that correctly treat their inputs as data do not establish an injection path.",
  "supportingPublications": [
    "awesome-copilot-ci"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "github/awesome-copilot",
  "commit": "43a11657b19afaa96568f4736a14f80583b8f583",
  "sourcePaths": [
    "skills/github-actions-hardening/SKILL.md",
    "skills/github-actions-hardening/references/injection.md",
    "skills/github-actions-hardening/references/permissions-and-tokens.md",
    "skills/github-actions-hardening/references/supply-chain.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
