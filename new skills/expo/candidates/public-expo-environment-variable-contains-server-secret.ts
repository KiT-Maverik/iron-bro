import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Independent candidate — awaiting editorial review; never auto-import. */
const candidate = {
  "slug": "public-expo-environment-variable-contains-server-secret",
  "name": "Public Expo Environment Variable Contains a Server Secret",
  "summary": "A privileged token or database credential is embedded into a distributable Expo client bundle through an EXPO_PUBLIC_ environment variable.",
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
  "runtimes": [
    "browser"
  ],
  "ecosystems": [],
  "tools": [
    "eas-cli"
  ],
  "agentEnvironments": [],
  "problem": "Expo inlines EXPO_PUBLIC_ values into JavaScript distributed to devices and browsers. A secret intended to remain on the server ceases to be confidential if exposed through client environment variables, committed app config or bundled code; hiding it in the source .env file does not protect the compiled value.",
  "consequences": "Anyone who obtains the app bundle may extract the credential and access the external service with its privileges, potentially reading or modifying data or consuming paid resources.",
  "detection": "Search app config, EXPO_PUBLIC_ uses, public env files and the built client bundle for credential-bearing values. Determine actual scope and privilege of each value. Distinguish intentionally public API endpoints, publishable client keys and non-secret identifiers from private bearer keys, signing keys or database passwords.",
  "remediation": "Move privileged requests behind a server-controlled API route or backend, keep private values in server-side secrets without the public prefix, and authorize client calls server-side. Rebuild client artifacts, verify no private key remains in the distributable bundle and rotate credentials confirmed exposed.",
  "exceptions": "Public-facing project identifiers or intentionally publishable keys constrained by server-side access controls are not secrets merely because they appear in environment variables.",
  "supportingPublications": [
    "expo-skill-fetching",
    "expo-skill-hosting"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "expo/skills",
  "commit": "1223b9b2e3e2081f6728369472601990515d9c58",
  "sourcePaths": [
    "plugins/expo/skills/expo-data-fetching/SKILL.md",
    "plugins/expo/skills/eas-hosting/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
