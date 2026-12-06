import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "starknet-l1-handler-does-not-validate-origin",
  "name": "Starknet L1 Handler Does Not Validate Origin",
  "summary": "A Starknet L1 message handler changes sensitive L2 state without verifying that from_address identifies its intended L1 contract.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "backend"
  ],
  "architectureStyles": [],
  "languages": [
    "cairo"
  ],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "The bridge can deliver messages from multiple L1 contracts. A handler that authenticates message transport but never restricts the protocol-specific L1 origin can accept a validly formatted command or deposit notification from the wrong sender.",
  "consequences": "Unauthorized L1 callers may be able to credit tokens or invoke sensitive state transitions if the handler has privileged effects and no other authorization.",
  "detection": "Inspect #[l1_handler] paths, from_address checks and bridge/router verification before state changes. Trace the actual originating contract identity; compare authorized versus unauthorized sender messages in a controlled test.",
  "recommendations": "Require a trusted L1 source contract or governed allowlist at the handler boundary, validate payload/state invariants and add tests for wrong-origin messages.",
  "exceptions": "A handler deliberately intended for all L1 senders with unprivileged effects, or a trusted router that already validates protocol origin, does not fit.",
  "supportingPublications": [
    "trail-of-bits-skill-cairo"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "trailofbits/skills",
  "commit": "149d7b21f4067765b82e67029730b42d228ef4b4",
  "sourcePaths": [
    "plugins/building-secure-contracts/skills/cairo-vulnerability-scanner/SKILL.md",
    "plugins/building-secure-contracts/skills/cairo-vulnerability-scanner/resources/VULNERABILITY_PATTERNS.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
