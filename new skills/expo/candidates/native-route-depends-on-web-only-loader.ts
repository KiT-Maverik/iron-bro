import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Independent candidate — awaiting editorial review; never auto-import. */
const candidate = {
  "slug": "native-route-depends-on-web-only-loader",
  "name": "Native Route Depends on a Web-Only Loader",
  "summary": "An iOS or Android route assumes Expo Router web data loaders execute on native and therefore never obtains the required data.",
  "source": "ai",
  "category": "CRS",
  "areas": [
    "mobile",
    "frontend"
  ],
  "architectureStyles": [],
  "languages": [
    "typescript",
    "javascript"
  ],
  "frameworks": [
    "expo-router",
    "react-native"
  ],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Expo Router route-level loaders described for SDK 55+ run under supported web rendering/export modes; they are not a native data source. Reusing loader-only screen logic on an Expo native route leaves an unsupported execution path.",
  "consequences": "A native screen may render indefinitely pending, show undefined data or fail to make authenticated requests even while the web build works.",
  "detection": "Inspect routes exporting loaders, useLoaderData calls, runtime platform targets and conditional native alternatives. Run the same route on an actual supported native build; confirm whether its data comes from a native-capable fetch path. Do not report a web-only product or a route that has an explicit native fallback.",
  "remediation": "Give native screens a client-side data path (fetch, TanStack Query or equivalent), with proper loading/error/empty states, or explicitly restrict the route to web. Keep server-only code and credentials out of native bundles, then verify both web and native behavior.",
  "exceptions": "Web-only routes using supported SDK and web output modes are valid, as are hybrid routes with a tested, separate native implementation.",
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
