import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "worker-credentials-embedded-in-source-or-public-configuration",
  "name": "Privileged Server Credentials Embedded in Public Source or Client Bundles",
  "summary": "Restricted server credentials appear in committed configuration or public web/mobile client assets, including Expo public environment variables.",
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
  "problem": "Secrets in public source, distributable JavaScript or mobile app bundles cannot remain private. Cloudflare Worker/Flagship tokens can be exposed through browser-bundled server providers, while Expo EXPO_PUBLIC_ variables are inlined into client JavaScript at build time even when their .env file is untracked. The problem is a truly private credential with meaningful privileges becoming visible, not a publishable identifier.",
  "consequences": "Anyone with access to the bundle or source history could reuse exposed credentials to access or mutate services, inspect protected flag configuration or consume paid resources according to the token's scope; removing the literal does not revoke earlier exposure.",
  "detection": "Inspect public source/configuration, Worker secret bindings, Flagship SDK provider initialization, Expo EXPO_PUBLIC_ references and emitted browser/mobile assets for credential exposure. Verify a suspected value's real permissions without printing secrets. Distinguish documented public-client keys, runtime-only secrets and dummy fixture values.",
  "exceptions": "Public sitekeys, scoped publishable client IDs, harmless fixture values and credentials genuinely confined to protected runtime secret bindings are not instances of this exposure.",
  "supportingPublications": [
    "cloudflare-skill-workers-best-practices",
    "cloudflare-skill-cloudflare-app-bootstrap",
    "cloudflare-skill-flagship",
    "expo-skill-fetching",
    "expo-skill-hosting"
  ],
  "reporter": null,
  "recommendations": "Consider trusted server-side secret stores and authenticated backend access to privileged operations. Keep Expo server tokens out of EXPO_PUBLIC_ values and avoid embedding Worker server-provider credentials into browser code; verify production artifacts and rotate any private token confirmed exposed."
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
