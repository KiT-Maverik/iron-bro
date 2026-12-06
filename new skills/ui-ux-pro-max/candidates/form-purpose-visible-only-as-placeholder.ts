import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Candidate only; not registered for import. */
const candidate = {
  slug: "form-purpose-visible-only-as-placeholder",
  name: "Form Fields Identified Only by Disappearing Placeholders",
  summary: "A field's purpose is communicated only by placeholder text, which disappears on input and may not provide a reliable programmatic label.",
  source: 'ai',
  category: "ALY",
  areas: ["frontend","mobile"],
  architectureStyles: [],
  languages: [],
  frameworks: [],
  runtimes: ["browser"],
  ecosystems: [],
  tools: [],
  agentEnvironments: [],
  problem: "Developers sometimes omit a persistent label because example text inside the input looks like a label. Once the user types, the only visible cue disappears; screen readers and autofill can also lack a stable accessible name when no label or equivalent exists.",
  consequences: "Users can forget what an edited value represents, especially in multi-field forms or after validation; screen reader users may hear an uninformative edit box. Mistakes become more likely where multiple numeric or similar fields appear.",
  detection: "Inspect form components and actual accessibility names, focusing on input elements with only placeholder or title attributes. Fill each field, navigate away and return; determine whether the question being asked remains clear. Test labels with assistive technology and validate association of label/for or platform equivalents.",
  remediation: "Provide a persistent visible label, programmatically linked to its control, with separate helper/example text as needed. Update input grouping for repeated fields; verify field names remain understandable after entry, error messages and autofill.",
  exceptions: "A field with an adequate adjacent permanent label or an accessible label whose purpose is otherwise visually obvious may not exhibit this defect. Search bars with clear surrounding context warrant case-by-case inspection rather than blanket flagging.",
  supportingPublications: ["ui-ux-pro-max-skill-ui-ux-pro-max","ui-ux-pro-max-skill-ui-styling"],
  reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'nextlevelbuilder/ui-ux-pro-max-skill',
  commit: '10c940056cce709c05df020b40e7113d62b3a30e',
  sourcePaths: [".claude/skills/ui-ux-pro-max/SKILL.md",".claude/skills/ui-ux-pro-max/references/quick-reference.md",".claude/skills/ui-styling/SKILL.md",".claude/skills/ui-styling/references/shadcn-accessibility.md"],
  status: 'awaiting-editorial-review',
} as const;

export default candidate;
