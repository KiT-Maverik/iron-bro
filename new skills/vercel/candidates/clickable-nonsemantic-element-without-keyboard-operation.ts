import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "clickable-nonsemantic-element-without-keyboard-operation",
  "name": "Clickable Nonsemantic Element Without Keyboard Operation",
  "summary": "A div, span or other noninteractive element is used as a button or navigation link without native keyboard and semantic behavior.",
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
  "problem": "Click handlers alone do not make a generic HTML element focusable or activatable with Enter/Space. Users may also lose link behaviors such as open-in-new-tab and destination announcements.",
  "consequences": "Keyboard and assistive-technology users can be blocked from navigation or actions available to pointer users.",
  "detection": "Find click handlers on nonsemantic elements and inspect actual role, focusability and keyboard activation behavior. Test Tab, Enter, Space, and Cmd/Ctrl-click as appropriate for the action's intent.",
  "recommendations": "Use button for actions and anchor/Link for navigation, preserving labels and focus styles. Only implement custom roles/keyboard handling when a native equivalent cannot express the interaction; verify all input methods.",
  "exceptions": "The element is not interactive, or a native interactive descendant owns the action and the container merely styles or groups it.",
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
