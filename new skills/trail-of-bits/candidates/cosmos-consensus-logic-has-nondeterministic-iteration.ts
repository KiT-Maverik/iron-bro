import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "cosmos-consensus-logic-has-nondeterministic-iteration",
  "name": "Cosmos Consensus Logic Has Nondeterministic Iteration",
  "summary": "Consensus-critical Cosmos SDK state changes depend on iteration order from a Go map or another nondeterministic source.",
  "source": "ai",
  "category": "RLB",
  "areas": [
    "backend",
    "database"
  ],
  "architectureStyles": [],
  "languages": [
    "go"
  ],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [
    "go-modules"
  ],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Go map iteration order can differ across validators. When a keeper or block handler uses that order to choose winners, round values, update storage or serialize a commitment, identical blocks may produce different state roots. If all effects commute and canonical serialization is assured, unordered traversal can be safe.",
  "consequences": "Divergent state transitions may halt consensus or cause inconsistent accounting; mere nondeterministic logging is not evidence of chain divergence.",
  "detection": "Trace map iteration and other platform-dependent operations through committed writes and outputs in BeginBlocker, EndBlocker, handlers and keepers. Replay identical input under varied order or process conditions and compare state roots, checking any commutativity claim.",
  "recommendations": "Sort state-changing inputs by stable canonical keys and use deterministic arithmetic and encoding. Add cross-run replay tests and verify upgrade compatibility for changed state transitions.",
  "exceptions": "Order-independent operations with canonical results, and telemetry-only iteration, do not meet this failure.",
  "supportingPublications": [
    "trail-of-bits-skill-cosmos"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "trailofbits/skills",
  "commit": "149d7b21f4067765b82e67029730b42d228ef4b4",
  "sourcePaths": [
    "plugins/building-secure-contracts/skills/cosmos-vulnerability-scanner/SKILL.md",
    "plugins/building-secure-contracts/skills/cosmos-vulnerability-scanner/resources/VULNERABILITY_PATTERNS.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
