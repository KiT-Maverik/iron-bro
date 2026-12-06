import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "asynchronous-checkout-fulfilled-before-payment-settles",
  "name": "Asynchronous Checkout Grants Access Before Payment Succeeds",
  "category": "CRS",
  "areas": [
    "backend",
    "api"
  ],
  "summary": "Fulfillment runs on checkout.session.completed even when the session is still unpaid, without handling the later async outcome.",
  "problem": "Delayed-notification payment methods may complete a Checkout Session before funds succeed. A handler that equates checkout.session.completed with payment confirmation grants entitlements prematurely and may never react to a subsequent async_payment_failed event.",
  "consequences": "Customers can receive goods or access without a settled successful payment, and legitimate delayed payments may never be fulfilled if async_payment_succeeded is ignored.",
  "detection": "Inspect event routing, status guards and supported payment methods. Determine whether completed handlers check session.payment_status and whether checkout.session.async_payment_succeeded and async_payment_failed are handled. Reproduce a delayed-payment method that completes while unpaid, then separately simulate success and failure; trace actual entitlements and order states.",
  "remediation": "Gate payment-dependent side effects on an authoritative paid status, support checkout.session.async_payment_succeeded for delayed success and a failure path for async_payment_failed, and make transitions idempotent and order-independent. Test unpaid-completed, eventual-paid, eventual-failed and replayed events.",
  "exceptions": "When all accepted methods settle synchronously, a completed event may already carry paid status; the defect is not subscribing to fewer events by itself but granting paid benefits while status is unpaid.",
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
    "skills/stripe-best-practices/references/payments.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
