import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "clickable-nonsemantic-element-without-keyboard-operation",
  "name": "Interactive Controls Without Reliable Keyboard Operation",
  "summary": "A clickable custom or nonsemantic control supports pointer actions but lacks the keyboard focus, activation, or composite-widget interaction behavior necessary to perform the same task.",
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
  "problem": "A generic div or span with onClick is not automatically keyboard operable; custom menus and dialogs can also trap or misplace focus or ignore expected Enter, Space, Escape and arrow-key interactions. The issue is an inability to perform an available pointer action with the keyboard, not a blanket prohibition on custom UI.",
  "consequences": "Keyboard and assistive-technology users can be blocked from navigation or actions available to pointer users.",
  "detection": "Test the control and surrounding flow using Tab, Shift+Tab, Enter, Space, Escape and relevant arrow keys. Inspect rendered semantics, focus order, activation, dialog focus restoration and expected composite-widget patterns. Confirm the action blocked by keyboard and distinguish it from independent focus-visibility or labeling defects. Check actual keyboard focus and Enter, Space or arrow behavior of custom pointer controls; an interactive role alone does not establish working keyboard activation.",
  "recommendations": "Prefer semantic button and link controls with appropriate names. Where a custom composite widget is necessary, implement its documented keyboard and focus model, including reasonable focus return. Verify equivalent keyboard and pointer outcomes with an assistive-technology test rather than ad hoc handlers alone.",
  "exceptions": "Decorative content does not require activation; a native interactive descendant may own the action. Composite widgets can use roving tabindex instead of every option receiving a Tab stop. Evaluate behavior against the intended interaction contract.",
  "supportingPublications": [
    "vercel-agent-skill-web-design-guidelines",
    "addy-osmani-agent-skill-accessibility-engineering",
    "addy-osmani-agent-skill-frontend-ui-engineering",
    "ui-ux-pro-max-skill-ui-ux-pro-max",
    "ui-ux-pro-max-skill-ui-styling"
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
