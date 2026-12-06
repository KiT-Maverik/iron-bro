import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "keyboard-focus-obscured-by-sticky-ui",
  "name": "Keyboard Focus Obscured by Sticky Headers or Overlays",
  "summary": "Keyboard navigation moves focus to an otherwise operable control, but fixed or sticky interface chrome covers its visible location.",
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
  "problem": "A sticky navigation bar, bottom action tray or overlapping panel can occupy the viewport region where browser focus scrolling positions a link or form control. The control may technically receive focus and even display a focus ring, yet the user cannot see it. This is distinct from CSS removing the focus indicator.",
  "consequences": "Keyboard users can lose track of what Enter or Space will activate, miss a form error or fail to discover actions that are obscured by an overlay.",
  "detection": "At supported zoom levels and narrow/short viewports, tab through elements near sticky boundaries and dialog scroll containers. Record the focused element from document.activeElement, its bounding box and whether the sticky layer visually obscures it; exercise focus from form validation and anchor navigation. Confirm the problem is not a deliberately trapped modal background or a transient closing overlay. Test keyboard focus while scrolling underneath persistent banners, headers and footers at narrow viewport heights and high zoom.",
  "recommendations": "Reserve suitable scroll-padding/scroll-margin offsets for predictable sticky chrome and adjust scroll-into-view/focus management for dynamic overlays. Prevent inert underlying controls from remaining in the tab sequence when a true modal is active. Verify focus visibility after Tab, Shift+Tab, programmatic error focus, zoom and responsive layout changes.",
  "exceptions": "The focused element is intentionally outside the active interaction scope and correctly made inert, or the overlay moves/repositions to reveal focus before a user could act.",
  "supportingPublications": [
    "vercel-agent-skill-web-design-guidelines",
    "ui-ux-pro-max-skill-ui-ux-pro-max"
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
