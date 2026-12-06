import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Independent candidate — awaiting editorial review; never auto-import. */
const candidate = {
  "slug": "failed-mobile-save-discards-unsaved-input",
  "name": "Failed Mobile Save Discards Unsaved Input",
  "summary": "A form clears its draft or closes before an asynchronous save has been confirmed and cannot recover from failure.",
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
  "tools": [],
  "agentEnvironments": [],
  "problem": "Save handlers sometimes reset state, navigate away, or dismiss a sheet immediately after starting a mutation. A network failure or rejected server validation then leaves the user without the data they entered, even if an optimistic UI briefly appeared successful.",
  "consequences": "Users may need to reenter substantial work; repeated taps can also create duplicate writes if the action is not disabled or made idempotent while pending.",
  "detection": "Trace each primary save handler and mutation state through slow network, 4xx validation, offline failure and duplicate tap. Confirm when draft state is cleared or sheet dismissed versus when the server acknowledges the write. An intentional local-only form with synchronous durable save is not affected.",
  "remediation": "Keep the editable draft and form visible until confirmed success, show an inline retryable error, and disable or deduplicate submissions while pending. For optimistic updates, implement rollback of cached state on failure. Test both failure and eventual success without losing input.",
  "exceptions": "Explicitly discardable drafts and actions that intentionally enqueue a durable offline write with clear user feedback can use a different confirmation boundary.",
  "supportingPublications": [
    "expo-skill-fetching",
    "expo-skill-native"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "expo/skills",
  "commit": "1223b9b2e3e2081f6728369472601990515d9c58",
  "sourcePaths": [
    "plugins/expo/skills/expo-data-fetching/SKILL.md",
    "plugins/expo/skills/expo-native-ui/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
