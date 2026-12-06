import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "connect-separate-charges-use-unsupported-application-fees",
  "name": "Separate Connect Charges Incorrectly Use Application Fee Amount",
  "category": "CRS",
  "areas": [
    "backend",
    "api"
  ],
  "summary": "A separate-charges-and-transfers integration attempts to collect its platform margin through application_fee_amount rather than its transfer allocation.",
  "problem": "In separate charges and transfers, the platform receives the charge and later transfers amounts to connected accounts; the destination/direct charge application_fee_amount mechanism does not apply. Mixing the models can cause API rejection or business logic that assumes a margin was collected when it was not.",
  "consequences": "Payment requests can fail or the platform can remit more funds than intended, producing negative or unexpected margins and inaccurate seller settlements.",
  "detection": "Locate payment creation, charge pattern, transfer generation and settlement calculations. Confirm whether the charge truly follows separate charges and transfers rather than a destination/direct pattern. Search for application_fee_amount in that flow and reconcile collected charge, processing fees, transfer amounts and platform revenue using a realistic test transaction.",
  "remediation": "Remove unsupported application_fee_amount from separate-charge flows, calculate seller transfers and platform retention explicitly in minor currency units, and keep transfer/reversal bookkeeping consistent with settled amounts. Test single- and multi-seller splits, partial refunds and fee handling with precise ledger assertions.",
  "exceptions": "Using application_fee_amount is valid for supported destination/direct charge flows. A separate charge with an intentionally zero platform commission need not retain a margin.",
  "source": "ai",
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "supportingPublications": [
    "stripe-skill-connect-recommend",
    "stripe-skill-stripe-best-practices"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "stripe/ai",
  "commit": "6a71a48307fbae89b1b8dc414c2e040a9e633606",
  "sourcePaths": [
    "skills/connect-recommend/SKILL.md",
    "skills/stripe-best-practices/SKILL.md",
    "skills/stripe-best-practices/references/connect.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
