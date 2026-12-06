import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "fee-charging-token-credited-at-nominal-amount",
  "name": "Fee-Charging Token Credited at Nominal Amount",
  "summary": "A protocol records the requested ERC-20 transfer amount even though a supported fee-on-transfer token delivers fewer units.",
  "source": "ai",
  "category": "CRS",
  "areas": [
    "backend"
  ],
  "architectureStyles": [],
  "languages": [
    "solidity"
  ],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "A deposit accounting path may credit shares or claim balances from the nominal transferFrom argument. Fee-on-transfer assets deduct a portion, so received tokens can be less than the credited liability. Token acceptance policy determines applicability.",
  "consequences": "Inflated balances or shares may become undercollateralized and lead to withdrawal failure or losses, depending on whether fees are applied during relevant flows.",
  "detection": "Inspect transferFrom deposits, allowed token types, pre/post balanceOf snapshots and ledger updates. Use a fee-on-transfer test token and compare actual received balance with credited amount, including withdrawals and edge cases.",
  "recommendations": "Credit verified balance deltas with appropriate reentrancy protections or disallow incompatible assets with enforced allowlists. Test conservation with fee deductions and rebasing separately.",
  "exceptions": "Strictly enforced ordinary-token allowlists, or designs that intentionally account differently with complete backing, may be safe.",
  "supportingPublications": [
    "trail-of-bits-skill-token"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "trailofbits/skills",
  "commit": "149d7b21f4067765b82e67029730b42d228ef4b4",
  "sourcePaths": [
    "plugins/building-secure-contracts/skills/token-integration-analyzer/SKILL.md",
    "plugins/building-secure-contracts/skills/token-integration-analyzer/resources/ASSESSMENT_CATEGORIES.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
