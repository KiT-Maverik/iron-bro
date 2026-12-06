import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "user-specific-response-served-through-shared-cache",
  "name": "Personalized Data Published in Shared Responses or Static Artifacts",
  "summary": "Private viewer-dependent data is stored in a shared CDN response or prebuilt static artifact and can reach unrelated users.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "backend",
    "infrastructure",
    "api",
    "frontend"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "An identity-insensitive CDN cache keyed by path may reuse one viewer's private response for another. Similarly, an Expo Router static export runs loaders at build time without a real user request; putting personalized or auth-dependent loader results into public generated HTML/data embeds a viewer-specific response in an artifact shared with every visitor. The problem requires actual private data in the shared output, not caching or static export in itself.",
  "consequences": "Another account can receive confidential or misleading dashboard, profile or tenant data when a shared response or exported page bypasses the intended identity boundary.",
  "detection": "Inspect CDN cache policy/keys and Vary behavior on user-dependent routes. For static Expo web output inspect loader execution timing, assumed cookies and generated HTML/data for private fields. Use two harmless test identities to check shared response behavior, and confirm whether runtime authenticated fetches are correctly isolated.",
  "recommendations": "Consider private/no-store response policies or verified partitioned caches for protected content. Keep static exports limited to public build-safe data and move personalization behind a runtime-authenticated endpoint or request-time rendering. Verify emitted artifacts and user separation after deployment.",
  "exceptions": "Identical intentionally public data, truly identity-partitioned caches and static pages that obtain viewer-dependent data exclusively through a separately authorized runtime API are valid.",
  "supportingPublications": [
    "vercel-agent-skill-vercel-optimize",
    "expo-skill-fetching"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "vercel-labs/agent-skills",
  "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
  "sourcePaths": [
    "skills/vercel-optimize/references/support-topics/cdn-cache-auth-safety.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
