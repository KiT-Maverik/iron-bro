import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Independent candidate — awaiting editorial review; never auto-import. */
const candidate = {
  "slug": "auth-token-stored-in-unprotected-mobile-key-value-storage",
  "name": "Authentication Token Stored in Unprotected Mobile Key-Value Storage",
  "summary": "Reusable authentication credentials are persisted in ordinary app key-value storage instead of storage designed for secrets.",
  "source": "ai",
  "category": "SEC",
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
  "problem": "Convenience layers such as localStorage polyfills or general-purpose SQLite key-value stores are suitable for non-sensitive preferences but do not provide the OS-backed secret handling expected for bearer tokens or passwords. A web migration that blindly ports token persistence can accidentally change its threat model.",
  "consequences": "A token readable through app backups, debugging or less-protected storage may be recovered and replayed, depending on device security and the app's authentication design.",
  "detection": "Trace where access/refresh tokens and password-like values are written and read on iOS/Android. Identify the actual backing store and its platform protections; distinguish a short-lived public flag from a reusable credential. Evaluate token scope, expiry and server-side revocation before declaring practical impact.",
  "remediation": "Move persistent credentials to expo-secure-store or a comparably protected platform keystore/keychain wrapper, minimize token lifetime and scope, and remove or migrate old stored copies. Verify cold-start login, logout and token refresh across supported platforms and confirm no credential remains in the legacy store.",
  "exceptions": "Public preferences and non-secret session indicators do not require secret storage. Short-lived in-memory tokens with a different secure lifecycle may be valid.",
  "supportingPublications": [
    "expo-skill-native",
    "expo-skill-web-to-native",
    "expo-skill-fetching"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "expo/skills",
  "commit": "1223b9b2e3e2081f6728369472601990515d9c58",
  "sourcePaths": [
    "plugins/expo/skills/expo-native-ui/SKILL.md",
    "plugins/expo/skills/expo-web-to-native/SKILL.md",
    "plugins/expo/skills/expo-data-fetching/SKILL.md"
  ],
  "status": "awaiting-editorial-review",
  "supportingReferencePaths": [
    "plugins/expo/skills/expo-native-ui/references/storage.md",
    "plugins/expo/skills/expo-web-to-native/references/false-friends.md"
  ]
} as const;

export default candidate;
