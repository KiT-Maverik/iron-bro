import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "stripe-automatic-tax-enabled-without-active-registration",
  "name": "Stripe Automatic Tax Enabled Without Applicable Active Registrations",
  "category": "CRS",
  "areas": [
    "backend",
    "api"
  ],
  "summary": "The code enables automatic_tax but the liable Stripe account has no active registration for jurisdictions where it is legally supposed to collect tax.",
  "problem": "Enabling tax calculation on a Checkout Session, Invoice or Subscription does not register a seller or automatically establish a collecting jurisdiction. Stripe can return a successful transaction with zero collected tax, especially when Tax Settings are pending or the required registration is absent.",
  "consequences": "Tax may be under-collected without an API failure, leaving the business with reporting and potential tax exposure; the exact obligation depends on the seller, products, customer and jurisdiction.",
  "detection": "Inspect the integration's automatic_tax options, applicable entity under Connect tax liability, Tax Settings status, active registrations and affected product tax codes. Preview a prospective invoice for a representative registered jurisdiction and examine line-item taxability_reason. Distinguish a missing registration from legitimately exempt customers, nontaxable goods or jurisdictions with no obligation; do not infer that every zero-tax result is wrong.",
  "remediation": "Confirm legal registration requirements with the business/tax advisor before changing jurisdictions. Configure the correct liable account's active registrations, tax origin, product codes and pricing behavior, enable automatic tax on each relevant flow, and verify via live-safe invoice previews and representative customer addresses. Check existing subscriptions separately because past finalized invoices are not retroactively updated.",
  "exceptions": "Zero tax is valid for exempt customers or products and for jurisdictions with no collection obligation. A tax registration recorded in Stripe is not itself registration with the tax authority.",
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
    "skills/stripe-best-practices/references/tax.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
