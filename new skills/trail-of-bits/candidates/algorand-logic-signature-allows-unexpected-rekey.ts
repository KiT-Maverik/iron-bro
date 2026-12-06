import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "algorand-logic-signature-allows-unexpected-rekey",
  "name": "Algorand Logic Signature Allows Unexpected Rekey",
  "summary": "An Algorand LogicSig authorizes an otherwise valid transaction while leaving its RekeyTo address unconstrained.",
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
  "problem": "Algorand transaction authorization can change future spending authority through RekeyTo independently of the ordinary payment receiver and amount. Rules that check only amount or type may authorize a different account-authorization effect than intended.",
  "consequences": "If the signer controls an account and an adversary supplies a permitted transaction, rekeying to an attacker address may transfer future authorization. Actual risk depends on the account and group authorization path.",
  "detection": "Inspect TEAL/PyTeal rules, eligible transaction groups and inner transactions for RekeyTo constraints. Test an otherwise accepted payment with a nonzero unexpected rekey target and confirm rejection or acceptance.",
  "recommendations": "Reject nonzero RekeyTo for ordinary operations; for intentional rekeying bind destination and signer policy explicitly. Add tests for unexpected targets in each eligible group position.",
  "exceptions": "Deliberately authorized and constrained rekey operations are valid. Do not report an account or transaction the program cannot authorize.",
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
