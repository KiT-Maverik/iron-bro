import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "subscription-state-ignores-renewal-and-cancellation-events",
  "name": "Subscription Entitlements Ignore Post-Checkout Billing Events",
  "category": "RLB",
  "areas": [
    "backend",
    "api"
  ],
  "summary": "An application sets subscription access at initial Checkout but does not reconcile later payment failures, renewals, changes or cancellation events.",
  "problem": "Stripe Billing updates subscription and invoice state asynchronously, independently of the signup page. A local entitlement record that only depends on initial completion cannot represent subsequent renewal invoices, failed collection, cancellation, or plan changes.",
  "consequences": "Paid users may lose service after successful renewal, canceled or unpaid users may retain access, and support may see stale subscription status.",
  "detection": "Trace the entitlement database and handlers for customer.subscription events, invoice.paid and invoice.payment_failed. Compare the transitions with the Stripe subscription state under a renewal, failed invoice, scheduled cancellation and plan change. Check whether local updates identify the correct customer/subscription resource and are resilient to repeated or out-of-order events.",
  "remediation": "Implement signed webhook-driven reconciliation using the subscription/invoice object graph to find the local owner, store durable current state, and apply idempotent transitions according to product entitlement rules. Cover renewals, failed payments, cancellations and plan changes in automated fixtures and reconcile against Stripe after missed deliveries.",
  "exceptions": "An application that always queries the authoritative Billing state before granting access and maintains no local subscription state may not need a mirrored local status, but still needs an explicit strategy for asynchronous effects and failures.",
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
