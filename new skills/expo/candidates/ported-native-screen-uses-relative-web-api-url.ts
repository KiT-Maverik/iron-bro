import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Independent candidate — awaiting editorial review; never auto-import. */
const candidate = {
  "slug": "ported-native-screen-uses-relative-web-api-url",
  "name": "Native Screen Uses an Unresolvable Relative Web API URL",
  "summary": "A React web screen ported to native still fetches a relative /api path that has no browser origin on the device.",
  "source": "ai",
  "category": "CRS",
  "areas": [
    "mobile",
    "api"
  ],
  "architectureStyles": [],
  "languages": [
    "typescript",
    "javascript"
  ],
  "frameworks": [
    "react-native"
  ],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Web apps resolve relative requests against the current page origin. A React Native app does not automatically host the old Next.js or web server under its screen URL; when migrated data code calls a relative endpoint without a configured reachable base, the request cannot reach the backend.",
  "consequences": "Data-dependent screens or authentication flows fail on iOS/Android while continuing to work in the browser, often with misleading generic network errors.",
  "detection": "Trace fetch/HTTP client base URLs in ported screens and check how the native runtime determines host and scheme. Run native requests against a real reachable backend rather than only Metro or a browser preview. A resolved absolute base configured by an HTTP client can make a relative call valid; test its final URL before reporting.",
  "remediation": "Keep backend endpoints deployed and configure a reachable HTTPS API origin per environment; construct requests through a shared client with authenticated headers and clear error states. Test on a physical device and simulator on networks that cannot resolve localhost to the developer machine.",
  "exceptions": "Web-only code or URL-resolution helpers that reliably convert relative paths to reachable absolute URLs are not affected.",
  "supportingPublications": [
    "expo-skill-web-to-native"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "expo/skills",
  "commit": "1223b9b2e3e2081f6728369472601990515d9c58",
  "sourcePaths": [
    "plugins/expo/skills/expo-web-to-native/SKILL.md"
  ],
  "status": "awaiting-editorial-review",
  "supportingReferencePaths": [
    "plugins/expo/skills/expo-web-to-native/references/false-friends.md"
  ]
} as const;

export default candidate;
