import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Candidate only; not registered for import. */
const candidate = {
  slug: "form-errors-disconnected-from-invalid-fields",
  name: "Form Errors Not Connected to the Affected Inputs",
  summary: "Validation failures appear away from affected fields or without accessible error relationships, making them hard to locate and correct.",
  source: 'ai',
  category: "ALY",
  areas: ["frontend","mobile"],
  architectureStyles: [],
  languages: [],
  frameworks: [],
  runtimes: [],
  ecosystems: [],
  tools: [],
  agentEnvironments: [],
  problem: "A generic toast or red border can report 'invalid' without identifying which field failed, what constraint was violated or where to return. Some implementations render detailed messages visually but omit aria-describedby/aria-errormessage, error state and focus navigation needed by assistive technologies.",
  consequences: "Users may repeatedly submit the same invalid form and lose time locating the error. Screen-reader users can miss error text entirely, and color-only cues can make a form unusable.",
  detection: "Submit empty and deliberately invalid inputs in each form. Inspect the visible error near every failing field, its computed accessible description, aria-invalid or native validity state, and error summary links where used. Check that summary links, when provided, activate the correct invalid control and that its error can be discovered on keyboard focus or via an appropriate announcement. Capture an example of an undiscoverable correction path.",
  remediation: "Present specific inline messages that say what to correct and associate them programmatically with fields; provide a focusable linked summary for multi-error submissions as appropriate. Verify the invalid field and its specific correction are discoverable using keyboard and screen reader; do not rely on a color change or detached toast.",
  exceptions: "Native browser constraint validation can provide adequate focus and messaging in simple forms. Not every form needs an error summary; a single clearly focused and described invalid field may suffice.",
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
