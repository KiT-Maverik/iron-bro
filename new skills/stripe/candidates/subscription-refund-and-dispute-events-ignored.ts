import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "subscription-refund-and-dispute-events-ignored",
  "name": "Subscription Charges Lack Refund, Dispute and Fraud Event Handling",
  "category": "RLB",
  "areas": [
    "backend",
    "api"
  ],
  "summary": "A live subscription integration handles renewal events but has no operational path for refunds, disputes or early fraud warnings affecting billed charges.",
  "problem": "Charge risk outcomes can arrive after a successful invoice and are not conveyed by subscription lifecycle webhooks alone. Without mapping charge events back through Stripe's version-appropriate resources to the affected subscription, the application cannot reliably reconcile money and entitlements.",
  "consequences": "Refunded charges may remain booked as revenue, fraud warnings can be missed, and disputed subscriptions may continue receiving benefits without a business decision about access.",
  "detection": "Inspect subscribed webhook types and downstream handlers for charge.refunded, charge.dispute.created and radar.early_fraud_warning.created. For each supported charge/invoice version, establish whether the relevant subscription is located through resource relationships and whether a recorded incident reaches an owner, state transition or reconciliation queue. Reproduce an affected charge and verify the expected response.",
  "remediation": "Subscribe only to actionable risk events, validate their signatures, resolve the affected subscription via Stripe object relationships, and implement product-appropriate notifications, reconciliation or entitlement review. Test a refund and dispute against a subscription invoice and verify traceability, deduplication and correct accounting.",
  "exceptions": "An integration whose subscriptions never create exposed charges or which delegates risk events to an explicitly verified external service may not need application-specific handlers; document the actual compensating control.",
  "architectureStyles": [
    "event-driven"
  ],
  "source": "ai",
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "supportingPublications": [
    "stripe-skill-stripe-best-practices"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "stripe/ai",
  "commit": "6a71a48307fbae89b1b8dc414c2e040a9e633606",
  "sourcePaths": [
    "skills/stripe-best-practices/SKILL.md",
    "skills/stripe-best-practices/references/billing.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
