import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial candidate only: this file is not imported by the live catalog. */
const candidate = {
    slug: "technical-document-assumes-undocumented-reader-context",
    name: "Technical Document Assumes Undocumented Reader Context",
    summary: "A technical specification or operational document requires decisions, definitions or environmental knowledge held only by its authors, so an intended reader cannot independently follow or validate it.",
    source: "ai",
    category: "MNT",
    areas: [
      "documentation"
    ],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "Author and reviewer may share implicit project history, acronyms, architecture decisions or deployment conventions. A draft can sound complete to both while omitting prerequisites, references or acceptance criteria needed by someone outside the drafting conversation. The problem is detectable by task-oriented reader testing, not by word count alone.",
    consequences: "Implementers may choose inconsistent interpretations, build the wrong interface or require repeated author clarification. Onboarding and incident-response procedures can become unreliable when a reader lacks unstated access or environmental assumptions.",
    detection: "Identify the document's intended audience and the decisions or actions it should enable. Give the document alone to a reviewer without the author's conversation context and ask concrete comprehension/action questions. Record what cannot be answered, ambiguous terms, missing prerequisites and contradictions; separate genuine gaps from information purposely restricted to a known audience.",
    recommendations: "Add the minimum missing definitions, assumptions, links, examples or acceptance criteria near the point of use. State scope and prerequisites explicitly, and remove contradictions rather than adding generic prose. Repeat the fresh-reader task test and verify critical questions can be answered from the intended document set.",
    exceptions: "Private runbooks or expert-only specifications may legitimately assume explicitly named organizational training or controlled internal references. A document not meant to be independently actionable should not be judged by implementation-runbook criteria.",
    supportingPublications: [
      "anthropic-doc-coauthoring"
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'anthropics/skills',
    commit: 'c82f95bc9d46711013adb11f692bcd915f559ce0',
    sourcePaths: [
      "skills/doc-coauthoring/SKILL.md"
    ],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
