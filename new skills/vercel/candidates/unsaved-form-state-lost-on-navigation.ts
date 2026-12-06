import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "unsaved-form-state-lost-on-navigation",
  "name": "Unsaved Form State Lost on Navigation",
  "summary": "A form with meaningful unsaved edits allows route changes or window closure without warning or recovery.",
  "source": "ai",
  "category": "UXP",
  "areas": [
    "frontend"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [
    "browser"
  ],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Draft data lives only in transient component state; leaving the page discards it. Ordinary link and browser navigation may not run the form's explicit cancel flow.",
  "consequences": "Users can lose substantial edits and must re-enter them, especially when an accidental shortcut or browser action navigates away.",
  "detection": "Edit a representative multi-field form and try internal navigation, browser back, refresh and tab close. Check autosave or persistent drafts, dirty-state tracking and whether navigation correctly waits for user decision.",
  "recommendations": "Persist recoverable drafts or add guarded navigation confirmation only while actual unsaved changes exist. Keep Save/Discard paths clear and test internal/external navigation, successful save and deliberate cancel.",
  "exceptions": "Changes are cheap and intentionally ephemeral, autosave reliably protects them, or warning users would create more friction than the actual loss risk.",
  "supportingPublications": [
    "vercel-agent-skill-web-design-guidelines"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "vercel-labs/agent-skills",
  "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
  "sourcePaths": [
    "skills/web-design-guidelines/references/command.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
