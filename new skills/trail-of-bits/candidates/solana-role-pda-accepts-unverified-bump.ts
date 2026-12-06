import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "solana-role-pda-accepts-unverified-bump",
  "name": "Solana Role PDA Accepts an Unverified Bump",
  "summary": "A Solana instruction trusts a supplied PDA bump or role seed without confirming the expected canonical role-specific address.",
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
  "problem": "Multiple derivations can exist for a set of role conventions; using a caller-supplied bump or mutable seed without account role checks may allow a different PDA to stand in for a vault or authority. PDA derivation is not by itself an authorization policy.",
  "consequences": "A reachable alternative PDA can redirect state or defeat intended account identity checks. Exploitability depends on initialization constraints and the contract's semantics.",
  "detection": "Follow find_program_address/create_program_address, stored bumps and Anchor seeds constraints. Re-derive the expected role address from trusted values; verify owner, discriminator and canonical bump when the role must be unique. Try invalid bumps in a local test.",
  "recommendations": "Enforce role-specific trusted seeds and canonical bump through Anchor constraints or explicit derivation checks; add tests that reject alternate addresses.",
  "exceptions": "Protocols intentionally supporting multiple authorized PDAs, including authenticated legacy bumps, need not require a single canonical address.",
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
