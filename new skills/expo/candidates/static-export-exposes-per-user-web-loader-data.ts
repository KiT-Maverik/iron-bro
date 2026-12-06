import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Independent candidate — awaiting editorial review; never auto-import. */
const candidate = {
  "slug": "static-export-exposes-per-user-web-loader-data",
  "name": "Static Export Exposes Per-User Loader Data",
  "summary": "A statically exported Expo web route embeds personalized or authorization-dependent loader data into a shared build artifact.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "frontend",
    "backend"
  ],
  "architectureStyles": [],
  "languages": [
    "typescript",
    "javascript"
  ],
  "frameworks": [
    "expo-router"
  ],
  "runtimes": [
    "browser",
    "nodejs"
  ],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "In static web export, loaders run at build time without a live request object, so they cannot safely derive a unique viewer's authenticated context. If code assumes request cookies or a per-user server session, exported HTML/data may contain the wrong account's data or a common fallback that is publicly served.",
  "consequences": "Private account information could become available to other visitors if included in the exported artifact; even without a leak, users may receive stale or incorrect account-specific content.",
  "detection": "Check web output mode, loader execution timing, build-time environment data and generated static pages for sensitive fields. Trace whether a loader accesses a real per-request identity or simply emits public shared data. Report only when viewer-specific information is included or the route relies on a nonexistent authenticated request.",
  "remediation": "Move personalized data to request-time authenticated server rendering or a protected client API fetch. Keep static exports limited to public/build-safe data. Verify generated files contain no user-specific secrets and test requests from separate identities.",
  "exceptions": "Public documentation, product catalogs or other intentionally shared static data are appropriate for static loaders; a static page whose authenticated data comes exclusively from a protected runtime API is not affected.",
  "supportingPublications": [
    "expo-skill-fetching"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "expo/skills",
  "commit": "1223b9b2e3e2081f6728369472601990515d9c58",
  "sourcePaths": [
    "plugins/expo/skills/expo-data-fetching/SKILL.md"
  ],
  "status": "awaiting-editorial-review",
  "supportingReferencePaths": [
    "plugins/expo/skills/expo-data-fetching/references/expo-router-loaders.md"
  ]
} as const;

export default candidate;
