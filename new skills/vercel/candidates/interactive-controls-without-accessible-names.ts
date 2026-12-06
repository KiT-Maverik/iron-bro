import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "interactive-controls-without-accessible-names",
  "name": "Interactive Controls Without Accessible Names",
  "summary": "A form input or icon-only action lacks an accessible name that conveys its purpose to assistive technology.",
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
  "problem": "Visual icons and placeholder-only fields often communicate intent by appearance while buttons and input elements expose no usable name through label, text or an ARIA naming mechanism.",
  "consequences": "Screen-reader users may encounter generic unlabeled controls and be unable to identify the right action or field.",
  "detection": "Inspect input-label relationships and icon-only buttons in the accessibility tree, testing representative screens with assistive technology. Confirm whether a visually hidden label, associated label or aria-labelledby already provides a meaningful name.",
  "recommendations": "Use visible associated labels where possible, or a concise aria-label/aria-labelledby for icon-only controls; avoid redundant labels that repeat conflicting content. Recheck accessible name and interaction after the change.",
  "exceptions": "A purely decorative icon is aria-hidden and not an interactive control, or the surrounding semantic element already supplies an accurate accessible name.",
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
