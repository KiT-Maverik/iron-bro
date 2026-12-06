import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "cryptographic-timing-depends-on-secret",
  "name": "Cryptographic Timing Depends on Secret Data",
  "summary": "Cryptographic code branches, indexes or performs variable-latency operations based on secret-derived values.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "backend",
    "mobile"
  ],
  "architectureStyles": [],
  "languages": [
    "c",
    "cpp",
    "rust",
    "go",
    "javascript",
    "typescript",
    "python"
  ],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Secret-dependent comparisons, divisions, branches and table accesses can compile to operations whose execution time leaks information. Static tool output is only a worklist: the source operand must be traced back to secret input, and compiler, architecture and optimization choices influence resulting machine code.",
  "consequences": "Given adequate measurements, some attackers can infer partial information about keys or authentication data. Exploitability is conditional on noise, access, query volume and architecture.",
  "detection": "Trace secret origins to comparisons, branch predicates, division operands and lookup indexes. Inspect generated code under production and alternative optimization/architecture combinations, and use statistical constant-time tests where appropriate. Exclude operations on public lengths or indices.",
  "recommendations": "Use audited constant-time primitives and comparisons rather than custom loops, then recheck compiled output and regression tests. Document statistical and microarchitectural limits of the evidence.",
  "exceptions": "Public data, unrelated retry timing and vetted library calls already providing relevant constant-time guarantees do not satisfy the condition.",
  "supportingPublications": [
    "trail-of-bits-skill-timing"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "trailofbits/skills",
  "commit": "149d7b21f4067765b82e67029730b42d228ef4b4",
  "sourcePaths": [
    "plugins/constant-time-analysis/skills/constant-time-analysis/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
