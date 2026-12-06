import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "compiler-removes-sensitive-memory-wipe",
  "name": "Compiler Removes Sensitive Memory Wipe",
  "summary": "A program tries to clear a secret but the optimized binary omits the write as an unobservable dead store.",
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
    "rust"
  ],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Plain memory wiping immediately before object death may be removed during optimization. A wipe visible in source therefore does not establish that the bytes are overwritten in production output. This signal specifically requires compiled evidence, not suspicion based on use of memset alone.",
  "consequences": "Residual credentials or keys may remain in addressable memory and become exposed by a later memory disclosure or crash dump, although memory retention by itself does not prove an attacker has read access.",
  "detection": "Trace sensitive buffers and intended wipe sites; compare optimized IR or assembly against source and confirm whether equivalent clearing remains. Use the actual target compiler and flags, not just a development configuration.",
  "recommendations": "Use compiler-resistant APIs such as explicit_bzero, memset_s when available, or a vetted zeroization library. Confirm correct length and verify emitted operations under supported builds.",
  "exceptions": "Non-secret buffers or securely erased values with verified emitted wipes do not qualify; avoid promising erasure of every register and memory copy.",
  "supportingPublications": [
    "trail-of-bits-skill-zeroize"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "trailofbits/skills",
  "commit": "149d7b21f4067765b82e67029730b42d228ef4b4",
  "sourcePaths": [
    "plugins/zeroize-audit/skills/zeroize-audit/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
