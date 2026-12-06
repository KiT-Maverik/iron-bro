import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "substrate-variable-work-is-undercharged",
  "name": "Substrate Variable Work Is Undercharged",
  "summary": "A FRAME dispatchable performs input-dependent expensive work but uses a fixed or underestimated transaction weight.",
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
  "problem": "A block's resource budget relies on charged weight approximating execution cost. Unbounded loops or variable storage operations with a low constant weight may allow one actor to use disproportionate validator CPU or I/O.",
  "consequences": "Untrusted callers may submit cheap expensive operations and degrade block production or liveness; severity depends on admission, maximum input and the verified weight model.",
  "detection": "Inspect #[pallet::weight], WeightInfo benchmarks, dispatchable loops and storage operations. Compare user-controlled input bounds and the measured worst-case cost to charged weight, including error paths.",
  "recommendations": "Use bounded input types and benchmark-derived weights parameterized by the relevant size measures. Re-run worst-case benchmarks and assert block weight accounting in tests.",
  "exceptions": "A proven bounded constant-cost call with conservative weight is not a defect. Privileged maintenance calls may carry different exposure.",
  "supportingPublications": [
    "trail-of-bits-skill-substrate"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "trailofbits/skills",
  "commit": "149d7b21f4067765b82e67029730b42d228ef4b4",
  "sourcePaths": [
    "plugins/building-secure-contracts/skills/substrate-vulnerability-scanner/SKILL.md",
    "plugins/building-secure-contracts/skills/substrate-vulnerability-scanner/resources/VULNERABILITY_PATTERNS.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
