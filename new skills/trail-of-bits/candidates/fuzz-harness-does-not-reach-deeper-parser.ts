import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "fuzz-harness-does-not-reach-deeper-parser",
  "name": "Fuzz Harness Does Not Reach Deeper Parser",
  "summary": "A security fuzzer consumes random bytes but almost always exits before reaching the parser or state transitions it is meant to exercise.",
  "source": "ai",
  "category": "TST",
  "areas": [
    "tests"
  ],
  "architectureStyles": [],
  "languages": [
    "c",
    "cpp",
    "rust"
  ],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [
    "libfuzzer",
    "cargo-fuzz"
  ],
  "agentEnvironments": [],
  "problem": "APIs requiring structured data, initialization, magic bytes or checksums can reject almost every unconstrained input. High iteration counts and no crashes then reveal little about deeper code. The problem is insufficient target reachability, not the existence of strict validation.",
  "consequences": "Security-relevant branches can stay untested while a green fuzz campaign suggests misleading coverage.",
  "detection": "Inspect harness setup and instrumentation coverage, trace known-good corpus seeds through the intended entry point, and find where random inputs stop. Distinguish unreachable production paths from missed valid branches.",
  "recommendations": "Seed valid structured samples, add grammar-aware input or dictionaries and reset state deterministically. Keep any fuzz-only validation bypass strictly out of production and verify increased meaningful coverage.",
  "exceptions": "A dedicated harness intentionally testing early input validation alone is legitimate when deeper paths are covered elsewhere.",
  "supportingPublications": [
    "trail-of-bits-skill-fuzz"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "trailofbits/skills",
  "commit": "149d7b21f4067765b82e67029730b42d228ef4b4",
  "sourcePaths": [
    "plugins/testing-handbook-skills/skills/harness-writing/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
