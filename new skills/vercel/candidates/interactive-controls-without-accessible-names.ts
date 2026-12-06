import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "interactive-controls-without-accessible-names",
  "name": "Interactive Controls Missing Accessible Names or State",
  "summary": "An interactive web or native control fails to expose its purpose or essential disabled, busy or selected semantics through the accessibility interface.",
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
  "problem": "Icon-only buttons, placeholder-only inputs and custom React Native Pressables can rely on visual appearance without an accessible name or role. Replacing a label with a spinner may also erase the announced name or misrepresent disabled/loading state. Platform APIs differ; missing an explicit prop is not a defect if inherited semantics already convey the correct information.",
  "consequences": "Screen-reader users may be unable to identify a control, distinguish a selected option or understand why an apparently actionable button no longer responds.",
  "detection": "Inspect the accessibility tree and actual interaction states. Check labels and ARIA on web; inspect React Native accessibilityRole, accessibilityLabel and accessibilityState or equivalent semantics on mobile. Test icon, loading, selected and disabled states with screen readers on supported platforms. For icon-only buttons and toggles, test the computed accessible name and state rather than the SVG or glyph alone.",
  "recommendations": "Prefer semantically correct native controls and clear visible labels. For custom controls, an accurate stable accessible name, appropriate role and state synchronized with behavior may be necessary. Verify actual assistive-technology announcements and operation across states.",
  "exceptions": "Decorative icons are not interactive controls, and elements already exposing accurate inherited names and states do not need redundant accessibility properties.",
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
