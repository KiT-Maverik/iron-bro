import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  slug: "sensitive-code-has-no-current-knowledgeable-owner",
  name: "Sensitive Code Has No Current Knowledgeable Owner",
  summary: "Security-critical code is maintained by no identifiable active owner, or documented ownership is not supported by recent maintenance evidence.",
  source: "ai",
  category: "SEC",
  areas: ["repository","backend"],
  architectureStyles: [],
  languages: [],
  frameworks: [],
  runtimes: [],
  ecosystems: [],
  tools: [],
  agentEnvironments: [],
  problem: "Authentication, authorization, cryptography, secrets, or other sensitive subsystems can be formally owned in CODEOWNERS yet have no active maintainer familiar with their implementation. A single historical contributor may have left or stopped reviewing changes. Git touch counts and code-change clusters can highlight such gaps but are only proxies for actual knowledge and responsibility; ownership risk requires corroboration with the team's current arrangements.",
  consequences: "Security fixes and reviews may be delayed or routed to unfamiliar maintainers, and subtle regressions can pass without appropriate expertise. If the only knowledgeable contributor becomes unavailable, recovery and incident response may become slower; this is an organizational risk rather than proof of a vulnerability in the code.",
  detection: "Scope genuinely sensitive paths using code inspection and repository-specific classification. Compare current CODEOWNERS/review policy, recent substantive commits (excluding large generated or dependency updates), actual reviewers, and current team assignments. Flag low-contributor areas only as candidates, then check whether an operational owner, pair rotation, or on-call subject expert exists. Record affected paths, time window, evidence of maintainers, and unverified assumptions rather than publishing people's private contact details.",
  recommendations: "Assign and document a reachable owner or rotation for each material sensitive subsystem, require appropriate reviewers for changes, add focused runbooks and architecture notes, and plan knowledge transfer or pairing for low-bus-factor areas. Verify that owner rules resolve to active teams and that a routine test PR reaches the intended reviewers; periodically revisit after team changes.",
  exceptions: "A one-person project, a recently created module, a deliberately vendor-maintained library, or a team with effective shared ownership may have only one git contributor without being orphaned. Raw commit volume and automated author identities are not reliable expertise measures on their own.",
  supportingPublications: ["openai-skill-security-ownership-map"],
  reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'openai/skills',
  commit: '49f948faa9258a0c61caceaf225e179651397431',
  sourcePaths: ["skills/.curated/security-ownership-map/SKILL.md"],
  status: 'awaiting-editorial-review',
} as const;

export default candidate;
