import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "stripe-app-webhooks-lose-merchant-account-context",
  "name": "Public Stripe App Webhooks Lose the Originating Merchant Context",
  "category": "SEC",
  "areas": [
    "backend",
    "api"
  ],
  "summary": "A multi-merchant Stripe App processes an event or performs a follow-up API call without binding it to the merchant account that emitted the event.",
  "problem": "Public platform-key Stripe Apps can receive Connect-style event fanout from installed accounts. The event.account identifier determines the merchant context; omitting it or trusting an unrelated user-provided account ID can route reads or writes under the wrong tenant.",
  "consequences": "An event may update the wrong merchant's records, leak data across tenants, or act on the platform's own account rather than the installer.",
  "detection": "Inspect webhook configuration, signed event parsing, tenant lookup, persistence keys, and subsequent Stripe SDK calls. Verify that the authenticated event.account is used to identify a known installation and the stripeAccount option scopes merchant operations. Test events from two installed accounts with overlapping local object identifiers and a deauthorized account.",
  "remediation": "After verifying the event signature, bind each event to its authenticated Stripe merchant account and validate installation status before modifying tenant state or acting on behalf of that account. Scope API calls and queries consistently, reject unknown or deauthorized merchants, and add cross-tenant regression tests.",
  "exceptions": "Private single-account apps with no connected-account fanout may not need event.account routing. Restricted-key apps have per-merchant webhook arrangements and should follow their actual authentication model.",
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
    "stripe-skill-stripe-apps"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "stripe/ai",
  "commit": "6a71a48307fbae89b1b8dc414c2e040a9e633606",
  "sourcePaths": [
    "skills/stripe-apps/SKILL.md",
    "skills/stripe-apps/references/webhooks.md",
    "skills/stripe-apps/references/authentication.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
