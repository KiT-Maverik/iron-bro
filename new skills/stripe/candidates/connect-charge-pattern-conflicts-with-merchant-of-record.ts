import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "connect-charge-pattern-conflicts-with-merchant-of-record",
  "name": "Connect Charge Pattern Conflicts With the Actual Merchant Relationship",
  "category": "CRS",
  "areas": [
    "backend",
    "api"
  ],
  "summary": "A Connect platform uses a charge model that assigns the merchant relationship and money flow to a different party than the one actually selling to the customer.",
  "problem": "Direct charges place the charge on the connected merchant, while ordinary destination or separate charges and transfers place the charge on the platform. The advanced on_behalf_of variant can assign the connected account as merchant of record even when the charge lives on the platform, so charge location alone does not settle the merchant relationship. A SaaS provider serving independent sellers and a marketplace operating checkout have different ownership, dispute, payout and tax relationships; API success alone does not validate the business mapping.",
  "consequences": "Misclassified payments can assign refunds, disputes, payment statements, tax or fee liability to an unintended party and complicate settlement or reconciliation.",
  "detection": "Map the real buyer-facing seller and customer relationship against the implemented charge creator, on_behalf_of, transfer_data, connected-account configuration, fee collector and losses collector. When on_behalf_of is present, verify the resulting merchant-of-record and settlement-merchant behavior against the API version and Stripe documentation instead of assuming platform ownership. Trace who owns the ledger and dispute liability for example orders. Check whether one charge must be split among multiple vendors or funds held for later transfer; avoid flagging valid platform-managed checkout merely because a connected account exists.",
  "remediation": "Choose direct, destination or separate charges and transfers, including any explicitly supported on_behalf_of variant, according to the contractual merchant relationship, seller independence and settlement timing. Align connected-account capabilities and responsibilities, tax liability, refund and dispute workflows, and ledger mappings. Plan a staged migration for live payments rather than rewriting settled charges; verify representative successful, refunded and disputed transactions.",
  "exceptions": "Platform-as-merchant arrangements and genuine multi-seller or hold-and-release flows can legitimately use separate or destination charges. Existing v1 accounts need not be recreated simply to align modern API usage. An on_behalf_of variant can legitimately identify the connected account as merchant of record despite a platform-created charge; do not flag it from charge location alone.",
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
