import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "worker-credentials-embedded-in-source-or-public-configuration",
  "name": "Privileged Server Credentials Embedded in Public Source or Client Bundles",
  "summary": "Restricted service credentials are embedded in committed configuration or public web/mobile assets, including Supabase service-role keys and other high-privilege SDK tokens. Stripe sk_ secret keys and rk_ restricted keys are privileged credentials too; a pk_ publishable key has a different trust model.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "backend",
    "frontend",
    "mobile",
    "infrastructure",
    "ci-cd"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Privileged server credentials bundled into public JavaScript or mobile builds cannot be kept secret. Cloudflare Worker/Flagship tokens, Expo EXPO_PUBLIC_ variables and Supabase service-role or secret API keys can be disclosed through public configuration, embedded client initializers, source maps or generated assets. Public/publishable client keys differ from privileged tokens; an actual sensitive credential with permissions beyond the intended public surface is required for this failure. Stripe secret or restricted keys copied into committed environment files, client-side bundles, mobile code or raw logs remain reusable even after a source edit removes the visible literal.",
  "consequences": "Recipients of a distributable client or public repository may reuse the key to reach elevated downstream APIs, potentially bypass application controls or consuming protected resources. Removing the literal later does not revoke a previously exposed credential. Compromised Stripe credentials may expose payment/customer data or initiate allowed financial operations within their configured scopes.",
  "detection": "Inspect client bundle configuration, frontend/mobile build-time variables, Supabase key type (publishable/anon versus service-role/secret), Worker provider initialization and generated artifacts for actually embedded privileged values. Verify effective key scope without exposing the secret itself. Trace whether sensitive keys remain in trusted server-only bindings and check the deployed artifact, not just an .env filename. Check Stripe sk_/rk_ values in delivered browser/mobile bundles, source history, CI output and credential-bearing logs without printing secrets. Distinguish public pk_ identifiers and inert examples from live keys.",
  "exceptions": "Supabase publishable/anon keys, explicitly public identifiers, intentionally low-privilege browser client credentials and inert test keys are not necessarily secrets. A server key held only in protected runtime bindings is not publicly embedded.",
  "supportingPublications": [
    "cloudflare-skill-workers-best-practices",
    "cloudflare-skill-cloudflare-app-bootstrap",
    "cloudflare-skill-flagship",
    "expo-skill-fetching",
    "expo-skill-hosting",
    "supabase-agent-skill-core",
    "stripe-skill-stripe-best-practices"
  ],
  "reporter": null,
  "recommendations": "Keep service-role, management and other privileged API tokens exclusively in trusted server/runtime secret storage, expose authorized operations through an enforcing backend boundary and distribute only documented public client keys to browsers/mobile apps. If a private key was exposed, rotate/revoke it and validate that no released assets still embed it. Rotate exposed Stripe keys and evaluate historical log/build artifacts and request history; keep sensitive values in protected server-side secret storage."
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "cloudflare/skills",
  "commit": "47dfc2ce969bf62acf8bc231198ade4bb02712e0",
  "sourcePaths": [
    "skills/workers-best-practices/SKILL.md",
    "skills/workers-best-practices/references/configuration.md",
    "skills/cloudflare-app-bootstrap/SKILL.md",
    "skills/flagship/SKILL.md"
  ],
  "status": "integration-reviewed"
} as const;

export default candidate;
