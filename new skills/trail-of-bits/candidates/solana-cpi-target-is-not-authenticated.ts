import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "solana-cpi-target-is-not-authenticated",
  "name": "Solana CPI Target Is Not Authenticated",
  "summary": "A Solana program delegates a cross-program invocation to a caller-controlled executable account without verifying the intended program identity.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "backend"
  ],
  "architectureStyles": [],
  "languages": [
    "rust"
  ],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [
    "cargo"
  ],
  "tools": [],
  "agentEnvironments": [],
  "problem": "An invoke or invoke_signed call may consume a program ID supplied in instruction accounts. If the target is not constrained, a malicious executable can receive privileged account metas or PDA signer powers in a call intended for a trusted program. Typed Anchor Program constraints may already enforce identity.",
  "consequences": "Substitution can cause unintended state changes or misuse signing authority, depending on writable accounts, seeds and actual CPI semantics.",
  "detection": "Trace CPI instruction program IDs and executable accounts from inputs through Anchor constraints and runtime validation. Confirm expected program identity and ownership before each sensitive call; test a substituted program in local integration tests.",
  "recommendations": "Require a trusted constant program ID or verified typed Program account, minimize signer/writable metas and add a negative substituted-target test.",
  "exceptions": "An intentionally extensible plugin system with a documented isolated trust model may allow dynamic targets; a correctly verified typed program account removes this issue.",
  "supportingPublications": [
    "trail-of-bits-skill-solana"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "trailofbits/skills",
  "commit": "149d7b21f4067765b82e67029730b42d228ef4b4",
  "sourcePaths": [
    "plugins/building-secure-contracts/skills/solana-vulnerability-scanner/SKILL.md",
    "plugins/building-secure-contracts/skills/solana-vulnerability-scanner/resources/VULNERABILITY_PATTERNS.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
