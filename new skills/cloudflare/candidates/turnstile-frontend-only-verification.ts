import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "turnstile-frontend-only-verification",
  "name": "Turnstile Frontend-Only Verification",
  "summary": "An application displays or checks a Turnstile widget but lets its backend process a protected action without validating the token with Siteverify.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "frontend",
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
  "problem": "A browser widget or JavaScript success callback is controlled by the client and does not prove a bot challenge passed to the server. If the backend accepts signup, login, checkout or a protected form regardless of canonical server-side Siteverify response, an attacker can call the endpoint directly and skip the widget.",
  "consequences": "Automated clients can submit the guarded operation without completing the challenge, defeating the application's intended abuse protection and potentially increasing spam, account creation or resource consumption.",
  "detection": "Find forms guarded by Turnstile and trace their submission endpoints. Inspect the server handler for a token received from the request, a secret-protected call to Siteverify, verification of success and fail-closed handling on errors. Replay the request with missing, invalid or reused tokens directly against a safe test backend. Do not rely on a browser test alone.",
  "remediation": "Validate each submitted token inside the existing backend immediately before executing the protected operation, using the private Turnstile secret stored server-side. Require Siteverify success, handle network/response failures as rejection and test direct API calls with invalid tokens. Keep the public sitekey separate from the secret.",
  "exceptions": "Unprotected public actions, routes whose security does not claim to rely on Turnstile, and downstream services that independently perform equivalent server-side validation are not findings.",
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
