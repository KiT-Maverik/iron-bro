import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Independent candidate — awaiting editorial review; never auto-import. */
const candidate = {
  "slug": "eas-build-archive-includes-gitignored-secrets",
  "name": "Private Credential Files Included in Build or CI Upload Artifacts",
  "summary": "A build, CI job or remote packaging step inadvertently uploads reusable credential files through an overly broad archive or artifact manifest.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "ci-cd",
    "mobile"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [
    "eas-cli",
    "github-actions"
  ],
  "agentEnvironments": [],
  "problem": "Sensitive keys, signing certificates, service-account JSON or generated token files can reside in a build workspace while an archive command, upload-artifact step or EAS Build upload includes more files than intended. In Expo, custom .easignore may differ from Git ignore rules; in GitHub Actions, a runtime-created credential can be swept into a later upload-artifact path or cache despite being masked in logs. The defect requires the actual private file to be included in an upload outside the intended secret-management boundary.",
  "consequences": "Recipients or operators with access to build workers, uploaded artifacts, caches or retained archives may recover and reuse credentials beyond the job's life. Removing the file from a subsequent archive does not revoke earlier leaked secrets.",
  "detection": "Trace sensitive file creation, storage, archive and upload steps in the actual pipeline. Expand .easignore/.gitignore exclusions, artifact upload path globs, symlinks, caches, cleanup ordering and downstream download rights. Verify with inert sentinel secrets that the actual uploaded contents include the private file; name-only matches and broad globs alone are insufficient. Identify credential scope and retention.",
  "exceptions": "Inert fixtures, public certificates and deliberately distributed non-sensitive files are not credential leaks. A path excluded by actual uploader semantics or a secure dedicated secret-transfer process may be acceptable.",
  "supportingPublications": [
    "expo-skill-stores",
    "getsentry-skill-gha-security-review"
  ],
  "reporter": null,
  "recommendations": "Consider narrow artifact allowlists, excluded private paths and credential-free build contexts. Keep signing and deployment secrets in protected secret-management facilities rather than upload directories, and remove temporary files before artifact creation. Use safe sentinel checks to confirm the upload manifest; rotate any confirmed leaked token."
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "expo/skills",
  "commit": "1223b9b2e3e2081f6728369472601990515d9c58",
  "sourcePaths": [
    "plugins/expo/skills/eas-app-stores/SKILL.md"
  ],
  "status": "integration-reviewed"
} as const;

export default candidate;
