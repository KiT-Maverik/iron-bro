import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "turnstile-verification-ignores-hostname-or-action",
  "name": "Turnstile Verification Ignores Hostname or Action",
  "summary": "The backend accepts any successful Turnstile Siteverify result without checking the expected action or deployment-specific hostname for the protected endpoint.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "backend",
    "api"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "A Siteverify success indicates a challenge response is valid, but the application may have distinct widgets, actions or hostnames for different workflows and environments. If the handler needs to bind verification to a signup, contact form or particular deployment, ignoring returned action and hostname can let a token acquired in the wrong context satisfy the sensitive operation.",
  "consequences": "Tokens from an unintended widget or allowed hostname may be accepted for a more sensitive endpoint, weakening the separation the application relies on. Permitting localhost in production expected-hostname checks also expands the accepted context unnecessarily.",
  "detection": "Inspect the Siteverify response handling for checks on success, action and hostname. Compare the intended widget action and frontend hostname with the deployed backend's validation allowlist. Test tokens from another action or domain, and an unavailable Siteverify service, confirming rejection where these fields are part of the protection contract.",
  "remediation": "Check the expected action and the production environment's approved frontend hostnames on every guarded handler, rejecting missing or mismatched values. Separate local development hostnames from production allowlists and keep the secret on the server. Verify cross-action and cross-hostname negative cases without blocking the legitimate flow.",
  "exceptions": "An integration that intentionally uses a single action and accepts multiple specifically authorized hostnames can configure that policy explicitly; do not require arbitrary host restrictions unsupported by its threat model.",
  "supportingPublications": [
    "cloudflare-skill-turnstile-spin"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "cloudflare/skills",
  "commit": "47dfc2ce969bf62acf8bc231198ade4bb02712e0",
  "sourcePaths": [
    "skills/turnstile-spin/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
