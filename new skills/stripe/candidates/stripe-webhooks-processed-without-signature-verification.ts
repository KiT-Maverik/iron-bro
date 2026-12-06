import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "stripe-webhooks-processed-without-signature-verification",
  "name": "Stripe Webhooks Processed Without Authenticating the Sender",
  "category": "SEC",
  "areas": [
    "backend",
    "api"
  ],
  "summary": "A Stripe webhook endpoint updates business state based on an unverified payload or verifies a transformed body that is not the original signed request.",
  "problem": "Event type and JSON fields are client-controlled until the Stripe signature is verified against the raw HTTP body with the correct endpoint signing secret. A public endpoint may accept a fabricated payment_succeeded or customer update event if it trusts the body or request headers without verification.",
  "consequences": "An attacker may forge entitlement grants, ledger changes, or downstream jobs. Even when separate authorization checks limit the harm, fake events can trigger cost and inconsistent state.",
  "detection": "Find publicly reachable Stripe webhook handlers and the first business-state write or queued side effect. Trace whether signature verification using the raw body, Stripe-Signature header, and endpoint-specific signing secret occurs before any processing. Test a valid signed fixture, an altered body, a missing or invalid signature, and a different endpoint secret; verify only authenticated events are accepted.",
  "remediation": "Use the official Stripe SDK webhook event construction/verification on unmodified request bytes before deserialization-driven actions. Store signing secrets outside source control, configure separate test/live endpoint secrets, reject failed verification and add regression tests for tampered payloads and correct delivery.",
  "exceptions": "An endpoint that cannot change state and only records untrusted samples is lower risk, but must still be identified as unauthenticated. Stripe CLI forwarding uses its own test signing secret rather than the production endpoint secret.",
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
    "stripe-skill-stripe-best-practices",
    "stripe-skill-stripe-apps"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "stripe/ai",
  "commit": "6a71a48307fbae89b1b8dc414c2e040a9e633606",
  "sourcePaths": [
    "skills/stripe-best-practices/SKILL.md",
    "skills/stripe-best-practices/references/security.md",
    "skills/stripe-apps/SKILL.md",
    "skills/stripe-apps/references/webhooks.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
