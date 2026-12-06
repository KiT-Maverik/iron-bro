import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "algorand-payment-unchecked-close-remainder",
  "name": "Algorand Payment Has Unchecked Close Remainder",
  "summary": "An Algorand transaction approval accepts an unintended CloseRemainderTo value on a payment.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "backend"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "CloseRemainderTo can move the account's remaining microAlgos and close it even when the regular transfer amount and receiver are legitimate. An approval rule that does not constrain the close field may authorize a materially different effect.",
  "consequences": "An actor able to submit such a signed transaction may redirect the residual balance and disrupt use of the account, if protocol rules allow that closure.",
  "detection": "Inspect every authorized payment and group member, including inner transaction construction, and check close_remainder_to constraints. Run a negative test with the expected recipient/amount but an unapproved close address.",
  "recommendations": "Require the zero close address on normal payments and restrict account-closing operations to explicit authorized paths and recipients. Regression-test the nonzero-field case.",
  "exceptions": "An explicitly required and authorized account close with a verified destination is legitimate.",
  "supportingPublications": [
    "trail-of-bits-skill-algo"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "trailofbits/skills",
  "commit": "149d7b21f4067765b82e67029730b42d228ef4b4",
  "sourcePaths": [
    "plugins/building-secure-contracts/skills/algorand-vulnerability-scanner/SKILL.md",
    "plugins/building-secure-contracts/skills/algorand-vulnerability-scanner/resources/VULNERABILITY_PATTERNS.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
