import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "connect-disputes-fail-to-recover-connected-transfers",
  "name": "Connect Disputes and Refunds Fail to Reverse Seller Transfers",
  "category": "RLB",
  "areas": [
    "backend",
    "api"
  ],
  "summary": "The platform bears a payment reversal but has no compensating transfer reversal or reconciliation for money already sent to a connected account.",
  "problem": "For destination and certain separate-charge flows, disputes and refunds debit the platform while the connected recipient may already have received funds. Transfer reversal is not universally automatic; assuming refund or dispute creation always recovers the recipient share leaves the platform exposed.",
  "consequences": "Without a recovery path, the platform may absorb both the returned customer amount and an unrecovered seller payout. Failed reversals can leave unresolved negative balances or inconsistent merchant statements.",
  "detection": "Inspect charge pattern, liability settings, refund/dispute handlers, reverse_transfer choices and transfer-reversal records. For a paid destination charge and a separate transfer, exercise a partial refund and a dispute; trace whether the platform actually recovers the intended amount, including failed reversal scenarios. Verify the contractual party that should bear each loss.",
  "remediation": "Define loss-allocation policy, add explicit transfer reversal or seller-debt recovery for affected flows where permitted, and persist reconciliation states and retry/manual-review paths. Test refunds, disputes, insufficient connected balances and partial recovery; confirm the platform and merchant ledgers reconcile to Stripe.",
  "exceptions": "If the platform intentionally absorbs loss as merchant of record, or the transfer has not yet occurred, a reversal may be unnecessary. Do not reverse transfers automatically without checking legal and product rules.",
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
