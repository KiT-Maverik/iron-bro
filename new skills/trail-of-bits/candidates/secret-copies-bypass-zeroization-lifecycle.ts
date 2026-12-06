import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "secret-copies-bypass-zeroization-lifecycle",
  "name": "Secret Copies Bypass Zeroization Lifecycle",
  "summary": "A secret's primary buffer is wiped but cloned values, temporaries, or error-path allocations remain live after the intended cleanup.",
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
  "problem": "Secret handling can create additional copies through assignments, by-value parameters, transformations and foreign calls. An explicit wipe of the original object does not cover those copies, particularly on early returns and exceptional control flow.",
  "consequences": "An attacker with a later memory disclosure opportunity may find sensitive bytes in a secondary location even after nominal cleanup. The size of that exposure depends on retention and attack access.",
  "detection": "Map secret propagation into stack/heap copies, early exits and ownership transfers; determine which paths clear each buffer and their complete sizes. Confirm reachable residual storage using control-flow or runtime evidence rather than grep alone.",
  "recommendations": "Minimize copies, use guarded secret owners with cleanup on all exits and supported secure wipe APIs; verify both success and failure paths through targeted tests and compiler inspection.",
  "exceptions": "Deliberately retained credentials required by the protocol, public data, and speculative register spills without convincing evidence must not be presented as confirmed defects.",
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
