import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "keyboard-focus-indicator-removed-without-replacement",
  "name": "Keyboard Focus Indicator Removed Without Replacement",
  "summary": "Interactive elements disable browser focus outlines without providing a sufficiently visible replacement, or overlays obscure focused controls.",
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
  "problem": "CSS outline:none or equivalent resets erase the focus location for keyboard users, particularly in dense toolbars, menus and dark themes. Sticky chrome can further hide a focused element.",
  "consequences": "Keyboard users may lose their place and activate unintended controls, harming task completion and accessibility.",
  "detection": "Tab through representative flows with keyboard only, including dialogs, overflow menus and sticky regions. Inspect CSS focus-visible rules and contrast/occlusion under supported themes.",
  "remediation": "Add a visible focus-visible treatment with sufficient contrast and ensure focused elements scroll into unobscured view; keep pointer focus behavior deliberate. Re-test keyboard traversal and high-contrast themes.",
  "exceptions": "A native control retains a usable focus indication, or a custom component shows an equivalent visible focus treatment on every keyboard-focus path.",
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
