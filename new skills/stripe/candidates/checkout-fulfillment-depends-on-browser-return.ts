import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "checkout-fulfillment-depends-on-browser-return",
  "name": "Paid Fulfillment Depends on the Customer Reaching the Return Page",
  "category": "RLB",
  "areas": [
    "backend",
    "frontend"
  ],
  "summary": "Orders or access are fulfilled only by code running on the Stripe Checkout success or return URL.",
  "problem": "The customer can complete payment and close the browser, lose connectivity, or never arrive at the success route. A browser redirect is neither a guaranteed notification nor authoritative proof of final payment status.",
  "consequences": "Successfully paid orders may remain unfulfilled, access can be lost, and support teams may need to reconcile payment status manually. If the redirect also grants access from query parameters alone it may create a separate unauthorized-fulfillment risk.",
  "detection": "Follow the order-completion flow from checkout creation through the success page and server-side webhook/event workers. Find the source of truth for paid status and all fulfillment side effects. Simulate a successful payment while deliberately never opening the success URL and verify the order is still fulfilled exactly once.",
  "remediation": "Persist a pending order keyed to a trusted Stripe object; handle authenticated checkout completion and asynchronous success events on the backend, checking actual payment status. Make fulfillment idempotent and durable, retry transient processing failures, and keep the return page a read-only status view. Verify a paid checkout completes without browser return and repeated event delivery does not duplicate fulfillment.",
  "exceptions": "A return page may display confirmation, poll order state, or guide the user if no side effects depend on visiting it. Fully synchronous payments still need a reliable server-side fulfillment path.",
  "source": "ai",
  "architectureStyles": [],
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
