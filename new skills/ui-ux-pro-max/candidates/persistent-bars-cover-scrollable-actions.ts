import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Candidate only; not registered for import. */
const candidate = {
  slug: "persistent-bars-cover-scrollable-actions",
  name: "Persistent Action Bars Cover Scrollable Content",
  summary: "Fixed headers, footers or mobile safe-area overlays physically cover the last rows, form buttons or content in a scroll container.",
  source: 'ai',
  category: "UXP",
  areas: ["frontend","mobile"],
  architectureStyles: [],
  languages: [],
  frameworks: [],
  runtimes: [],
  ecosystems: [],
  tools: [],
  agentEnvironments: [],
  problem: "Sticky bottom navigation and floating calls to action often layer over scrolling content without providing compensating content insets. On devices with gesture navigation or notches, a fixed control may also overlap OS system areas. The failure is about content reachability even before considering keyboard focus.",
  consequences: "The final form field, disclosure text or list item cannot be fully read or tapped, and users may assume that content does not exist. On mobile, primary actions can collide with operating-system gestures.",
  detection: "Inspect fixed and absolute bars, scroll parents and safe-area use. Scroll each affected page to its end in portrait and landscape, with keyboard open when relevant; determine whether the last item can be revealed entirely above the overlay and whether control hitboxes intersect system UI. Check nested scroll containers separately.",
  remediation: "Reserve bottom/top space in the appropriate scroll container, apply platform safe-area insets, adjust sticky positioning and handle visual viewport changes when the keyboard opens. Verify last-item visibility, touch operation and orientation changes on real or emulated devices.",
  exceptions: "A deliberate floating action button over nonessential background space is not automatically a failure. Do not add duplicate padding if the scroll container already accounts for the overlay or if content can be revealed without obstruction.",
  supportingPublications: ["ui-ux-pro-max-skill-ui-ux-pro-max"],
  reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'nextlevelbuilder/ui-ux-pro-max-skill',
  commit: '10c940056cce709c05df020b40e7113d62b3a30e',
  sourcePaths: [".claude/skills/ui-ux-pro-max/SKILL.md",".claude/skills/ui-ux-pro-max/references/quick-reference.md",".claude/skills/ui-ux-pro-max/references/pro-rules.md"],
  status: 'awaiting-editorial-review',
} as const;

export default candidate;
