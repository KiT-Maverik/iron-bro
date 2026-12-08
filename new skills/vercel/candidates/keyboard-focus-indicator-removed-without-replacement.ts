import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "keyboard-focus-indicator-removed-without-replacement",
  "name": "Keyboard Focus Indicator Removed Without Replacement",
  "summary": "A keyboard-operable control suppresses the browser's focus indication without an equivalent visible state, making keyboard navigation difficult to follow.",
  "source": "ai",
  "category": "ALY",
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
  "problem": "CSS resets such as outline: none, invisible custom rings, or focus styles that only appear on pointer hover remove the visual cue that identifies the currently focused control. This problem concerns focus visibility itself, not whether a sticky overlay physically obscures a correctly styled control.",
  "consequences": "Keyboard users may lose track of which action will run when they press Enter or Space, especially in dense dialogs and toolbars. The interaction can become practically inaccessible even though Tab still moves focus.",
  "detection": "Inspect the computed :focus-visible styles for links, buttons, inputs and custom focusable widgets, including normal, high-contrast and dark themes. Navigate with Tab and Shift+Tab without a mouse; check that each focused element has a perceivable indicator and that app styles do not override it. Distinguish a suppressed default outline from an intentional, equally visible custom ring.",
  "recommendations": "Remove blanket focus suppression or implement a sufficiently contrasting :focus-visible outline, border, underline or equivalent that survives theme changes. Verify keyboard focus through all interactive states and browser zoom settings; do not replace keyboard focus styling with hover styling.",
  "exceptions": "The native focus indication remains visible, or a custom focus treatment is demonstrably perceivable under supported themes and input methods.",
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
