import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "interactive-controls-without-accessible-names",
  "name": "Interactive Controls Without Accessible Names",
  "summary": "An interactive control does not expose a stable, meaningful programmatic name identifying its intended action or purpose to assistive technology.",
  "source": "ai",
  "category": "ALY",
  "areas": [
    "frontend",
    "mobile"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "An icon-only button, custom Pressable, unlabeled input or control whose only text disappears during loading can render and respond to touch or pointer input without a usable computed accessible name. Users of a screen reader then have no reliable way to identify its purpose. Missing a particular aria-label or accessibilityLabel attribute is not sufficient evidence if the native element or associated visible label already provides the name.",
  "consequences": "Without a meaningful accessible name, people using screen readers or voice control may be unable to distinguish similar controls, invoke the intended action or understand what an input requests. A spinner replacing the only label can make an otherwise discoverable control anonymous during an important state transition.",
  "detection": "Inspect the computed accessibility tree rather than just JSX attributes. Identify interactive buttons, links, fields, toggles and custom mobile controls and compare their announced names with the actual task, both initially and during loading. Use assistive-technology checks for the supported platforms, especially icon-only controls, dynamically replaced text and translated UI. Test focus and state separately; a missing selected/busy/disabled state is not by itself evidence that a name is absent.",
  "recommendations": "Native semantic elements and explicitly associated visible labels are usually preferable. Custom controls may need a programmatic name that remains accurate and stable across supported states; confirm actual screen-reader and voice-control discoverability without duplicating already inherited names.",
  "exceptions": "An accurately labeled native control needs no redundant aria-label or accessibilityLabel. Decorative noninteractive icons do not need a name of their own; transient changes to state announcements should be assessed separately from missing control purpose.",
  "supportingPublications": [
    "vercel-agent-skill-web-design-guidelines",
    "expo-skill-design",
    "expo-skill-native",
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
