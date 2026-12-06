import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "token-verifier-trusts-attacker-selected-algorithm",
  "name": "Token Verifier Trusts Attacker-Selected Algorithm",
  "summary": "An authentication verifier lets untrusted token metadata choose a signature algorithm or key interpretation outside trusted policy.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "backend",
    "api"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Token headers can advertise an algorithm, but a security verifier must bind accepted algorithms and key types to the application's own configuration. A flexible API with no strict allowlist may accept an unsigned mode or confuse asymmetric and symmetric verification.",
  "consequences": "Where the library and keys permit the confusion, a forged token could authenticate as another principal. The threat depends on actual library behavior, key handling and verification checks.",
  "detection": "Inspect JWT or signed-message verification calls, algorithm allowlists and key selection. Trace which values are taken from untrusted headers and test unsigned, changed-algorithm and wrong-key-type tokens in isolation. Require evidence of acceptance, not just a header field.",
  "recommendations": "Enforce trusted algorithms and compatible verification keys, reject unexpected modes and test negative cases. Keep distinct token families and issuers on separately configured verifiers.",
  "exceptions": "A verifier with a fixed checked allowlist, valid signature verification, and intentionally separate unsigned data formats does not have this failure.",
  "supportingPublications": [
    "trail-of-bits-skill-sharp"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "trailofbits/skills",
  "commit": "149d7b21f4067765b82e67029730b42d228ef4b4",
  "sourcePaths": [
    "plugins/sharp-edges/skills/sharp-edges/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
