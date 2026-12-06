import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Candidate only; not registered for import. */
const candidate = {
  slug: "authentication-input-blocks-paste-or-autofill",
  name: "Authentication Fields Reject Paste or Password Managers",
  summary: "A sign-in or verification flow prevents credential paste, platform autofill or password-manager input without a compelling security need.",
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
  problem: "Custom onPaste prevention, key filters and incomplete autocomplete attributes can force users to memorize or retype complex credentials or one-time codes. Some verification puzzles also require recalling arbitrary information instead of allowing a non-cognitive authentication method.",
  consequences: "People with memory, mobility or language limitations may be locked out; users may choose weaker passwords or enter codes incorrectly to cope with the restrictions. Forbidding paste does not itself mitigate credential theft.",
  detection: "Inspect login, confirmation and OTP components for preventDefault on paste, restrictive input handlers and missing semantic autocomplete hints. Test pasting a generated password, password-manager autofill and code autofill on supported devices. Determine whether a genuinely equivalent accessible sign-in path exists.",
  remediation: "Permit paste and standard autofill, use appropriate autocomplete and input-mode semantics, and avoid hostile custom key handling. Where a cognitive challenge exists, provide an accessible alternative compatible with the product's threat model. Test with at least one password manager and mobile keyboard.",
  exceptions: "Sensitive workflows may need controls against automated abuse, but these should not arbitrarily block legitimate paste. Legitimate enterprise authentication policies require case-specific analysis of compensating accessible options.",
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
