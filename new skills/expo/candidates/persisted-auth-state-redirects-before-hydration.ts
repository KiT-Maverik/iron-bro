import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Independent candidate — awaiting editorial review; never auto-import. */
const candidate = {
  "slug": "persisted-auth-state-redirects-before-hydration",
  "name": "Persisted Authentication Redirects Before Hydration",
  "summary": "Navigation makes a logged-in or logged-out decision before persisted authentication state has finished loading.",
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
    "react-native"
  ],
  "runtimes": [],
  "ecosystems": [],
  "tools": [
    "expo-secure-store"
  ],
  "agentEnvironments": [],
  "problem": "On mobile, tokens and session flags frequently load asynchronously from secure or persistent storage. If a route guard reads an initial default state as authoritative, it may navigate to the wrong screen before hydration completes, then redirect again when storage resolves.",
  "consequences": "Returning users may see login flashes, lose deep-link context or get stuck in navigation loops; a transient unauthorized screen can also confuse error and recovery handling.",
  "detection": "Inspect root layout, auth provider initialization, SecureStore or persisted-query hydration, and protected-route redirects. Launch with a valid saved session, expired session and no session using a cold start and deep link. Identify an actual redirect or sensitive render before the persisted state is known; a short intentional splash is not a defect.",
  "remediation": "Represent authentication as loading, authenticated or unauthenticated rather than defaulting to false. Hold routing decisions behind the initial hydration gate, validate expired credentials, then navigate once to the appropriate destination. Verify cold starts and refresh/deep-link flows on device.",
  "exceptions": "Purely in-memory authentication with synchronous known initial state, or a deliberately public landing screen that requires no auth decision, does not need a hydration gate.",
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
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
