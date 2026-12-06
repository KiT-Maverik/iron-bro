import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "connect-pricing-tool-overridden-by-explicit-application-fee",
  "name": "Connect Platform Pricing Is Overridden by Explicit Application Fees",
  "category": "CRS",
  "areas": [
    "backend",
    "api"
  ],
  "summary": "A Connect integration configures Stripe Platform Pricing Tool rules yet also specifies an explicit application_fee_amount on matching PaymentIntents.",
  "problem": "Platform Pricing Tool determines the platform fee according to Dashboard rules. An explicit per-payment application fee overrides those pricing rules, potentially bypassing fee recovery or tier-dependent pricing that finance expects to apply.",
  "consequences": "The actual platform margin can differ from configured pricing, leading to under-collection, surprise merchant economics, or reconciliation discrepancies.",
  "detection": "Inspect the connected platform's relevant pricing configuration and the creation paths for direct or destination charges. Identify whether application_fee_amount is supplied conditionally, and reconcile an example transaction's charged amount, Stripe fees, fee collected and expected margin. Confirm which mechanism the business intentionally selected before reporting.",
  "remediation": "Choose a single fee authority per flow: apply Dashboard pricing rules without an explicit amount when those rules should govern, or explicitly compute fees in code when the pricing tool is not used. Test representative payment amounts and currencies and compare Stripe fee records with the platform's expected margin.",
  "exceptions": "Explicit application_fee_amount is valid when the platform deliberately controls fee calculation instead of using Dashboard pricing rules. Separate charges and transfers require a different transfer-retention mechanism.",
  "source": "ai",
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "supportingPublications": [
    "stripe-skill-connect-recommend"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "stripe/ai",
  "commit": "6a71a48307fbae89b1b8dc414c2e040a9e633606",
  "sourcePaths": [
    "skills/connect-recommend/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
