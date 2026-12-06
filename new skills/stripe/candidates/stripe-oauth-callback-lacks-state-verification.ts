import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "stripe-oauth-callback-lacks-state-verification",
  "name": "Stripe OAuth Callback Accepts Unbound Authorization Responses",
  "category": "SEC",
  "areas": [
    "backend",
    "api"
  ],
  "summary": "An OAuth flow associates a Stripe account or token with the requesting user without validating a per-request unpredictable state value.",
  "problem": "Connect and Stripe Apps OAuth responses return to an application callback. If that callback accepts a valid code without checking state linked to the initiating authenticated session, an attacker can initiate a flow and trick another user into binding the wrong account or credential.",
  "consequences": "Login/connection CSRF can cause account confusion, unauthorized association, or payments routed under an unintended merchant identity.",
  "detection": "Inspect authorization URL generation, state persistence and callback handlers for all Stripe OAuth flows. Verify state is unguessable, generated per authorization attempt, bound to the initiating principal, checked before exchanging or storing tokens, and invalidated after use. Test missing, changed, replayed and cross-session values, including parallel authorization attempts.",
  "remediation": "Generate cryptographically random state per flow, store its binding in a short-lived server session or integrity-protected storage, validate it before code exchange and account linking, and consume it atomically. Add integration tests proving replay and a different browser/session cannot complete a flow.",
  "exceptions": "Server-to-server API key calls and Stripe-hosted flows that do not use application OAuth callbacks are out of scope. An alternative robust state-binding mechanism is valid if it provides equivalent CSRF protection.",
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
    "skills/stripe-best-practices/references/security.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
