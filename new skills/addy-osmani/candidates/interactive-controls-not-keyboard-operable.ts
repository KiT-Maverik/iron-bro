import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "interactive-controls-not-keyboard-operable",
  "name": "Interactive Controls Are Inoperable by Keyboard",
  "summary": "Elements that operate with a mouse cannot be reached or activated according to their expected keyboard interaction model.",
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
  "problem": "Click-only custom divs, lost focus indicators, inaccessible menus or improperly managed dialog focus may leave pointer users successful while keyboard and assistive-technology users are blocked. The problem is a demonstrated interaction failure, not a blanket ban on custom elements.",
  "consequences": "People relying on keyboards or screen readers can be unable to submit forms, navigate menus or exit overlays. Inadequate focus behavior can block an entire task even when static linting passes.",
  "detection": "Run the affected workflow by Tab, Shift+Tab, Enter, Space, Escape and relevant arrow keys. Inspect semantics, focus order, visible focus and restoration after dialogs; compare composite controls to their documented ARIA pattern. Note the actual blocked action and exclude noninteractive decoration.",
  "recommendations": "Replace faux controls with native semantic buttons/links where possible. Implement complete keyboard, focus and labeling behavior for necessary custom widgets. Test with keyboard and a named browser/screen-reader pair and add a runtime regression check.",
  "exceptions": "Composite widgets may intentionally use roving tabindex rather than tabbing every option. Decorative content requires no activation; evaluate each element against its actual interaction contract.",
  "supportingPublications": [
    "addy-osmani-agent-skill-accessibility-engineering",
    "addy-osmani-agent-skill-frontend-ui-engineering"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "addyosmani/agent-skills",
  "commit": "57d90c8b288b6d87787e6451f24af6e095ef4488",
  "sourcePaths": [
    "skills/accessibility-engineering/SKILL.md",
    "skills/frontend-ui-engineering/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
