import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Independent candidate — awaiting editorial review; never auto-import. */
const candidate = {
  "slug": "eas-build-archive-includes-gitignored-secrets",
  "name": "EAS Build Archive Includes Gitignored Secrets",
  "summary": "An EAS upload archive contains local credentials despite their absence from Git because its exclusion rules differ from the Git ignore rules.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "ci-cd",
    "mobile"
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
    "eas-cli"
  ],
  "agentEnvironments": [],
  "problem": "Before a remote EAS Build, the CLI packages project files for upload. A custom .easignore may supersede .gitignore; a key excluded from Git can therefore be present in the transmitted archive. Risk exists only when sensitive files are actually in the build context and not excluded.",
  "consequences": "Signing keys, service-account JSON, production environment files or simulator access tokens may leave the local trust boundary and become accessible to build workers or artifact readers beyond the intended secret-management workflow.",
  "detection": "Inspect app root, .gitignore, .easignore, EAS configuration and local secret-file locations without printing secret values. Check whether a custom .easignore exists and whether each sensitive path is excluded from the actual upload file list. Confirm that a secret is part of the archive before reporting; a name-only grep does not prove exposure.",
  "remediation": "Explicitly exclude private keys, service-account files, simulator session credentials and secret env files from the EAS archive. Supply required build values using managed EAS secrets or a protected CI secret store. Validate the archive manifest before uploading; rotate credentials if investigation establishes actual exposure.",
  "exceptions": "Local-only builds with no EAS upload are outside scope. Non-sensitive example configuration, public client identifiers and files already excluded from the actual archive are not findings.",
  "supportingPublications": [
    "expo-skill-stores"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "expo/skills",
  "commit": "1223b9b2e3e2081f6728369472601990515d9c58",
  "sourcePaths": [
    "plugins/expo/skills/eas-app-stores/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
