import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Candidate only; not registered for import. */
const candidate = {
  slug: "map-popup-renders-untrusted-feature-html",
  name: "Map Popups Inject Unescaped Feature Data as HTML",
  summary: "A map UI builds popup HTML by interpolating feature names or other untrusted geospatial attributes into an HTML string.",
  source: 'ai',
  category: "SEC",
  areas: ["frontend"],
  architectureStyles: [],
  languages: [],
  frameworks: [],
  runtimes: ["browser"],
  ecosystems: [],
  tools: [],
  agentEnvironments: [],
  problem: "Mapping libraries often expose setHTML or raw innerHTML APIs for popup contents. If labels, addresses or metadata come from external GeoJSON, search results or users, string interpolation can turn data into executable markup instead of harmless text.",
  consequences: "A malicious feature name can execute script in the application's origin, potentially exposing session data, changing UI state or performing user-authorized actions. The risk depends on the trust boundary and effective sanitization.",
  detection: "Find popup renderers and setHTML/innerHTML usage in map layers and feature-click handlers. Trace interpolated fields to data sources and inspect whether HTML is escaped, sanitized or constructed as DOM text. Test a harmless tag-like feature name in a safe environment to confirm whether it is treated as markup; avoid inferring exploitability from a method name alone.",
  remediation: "Use textContent/setText or DOM APIs to insert untrusted feature values; render structured elements with safe framework bindings and sanitize only when rich HTML is explicitly required. Add a regression test using special characters and verify the intended popup formatting remains intact.",
  exceptions: "Static, developer-owned HTML templates without untrusted insertion are not necessarily vulnerable. Correct context-aware sanitization and trusted-type policies can mitigate the risk; do not treat every call to an HTML API as exploitable.",
  supportingPublications: ["ui-ux-pro-max-skill-ui-ux-pro-max"],
  reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'nextlevelbuilder/ui-ux-pro-max-skill',
  commit: '10c940056cce709c05df020b40e7113d62b3a30e',
  sourcePaths: [".claude/skills/ui-ux-pro-max/SKILL.md",".claude/skills/ui-ux-pro-max/references/quick-reference.md"],
  status: 'awaiting-editorial-review',
} as const;

export default candidate;
