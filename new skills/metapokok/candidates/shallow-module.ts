import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "shallow-module",
    name: "Shallow Module",
    summary: "An abstraction exposes or forwards nearly the same complexity as its implementation, adding a surface to learn without meaningfully containing decisions or invariants.",
    source: "ai",
    category: "ARC",
    areas: ["repository"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "A module presents many of the same methods, parameters or dependencies that its consumers could already use, or simply delegates them unchanged through an extra layer. The client still understands the underlying behavior, error modes and coupling; the abstraction provides little useful policy, state control or isolation despite adding an independently maintained interface.",
    consequences: "If the layer hides no meaningful decisions, callers must understand multiple interfaces and changes may require edits across additional files without reducing coupling. Such indirection can increase navigation and debugging cost, though a small wrapper alone is not evidence that it harms maintenance.",
    detection: "Compare the caller-facing contract with the delegate's public surface. Trace representative calls through the intermediary and list what decisions, invariants or external variability it genuinely owns. Test whether removing the layer simplifies the call path without redistributing meaningful obligations to consumers. A thin adapter that isolates a real boundary is not equivalent to a purposeless pass-through.",
    recommendations: "A more cohesive, outcome-oriented interface may encapsulate the relevant invariants and orchestration; where no useful contract exists, a direct dependency or a smaller boundary could be clearer. Retain simple adapters when they isolate transport, vendor change, security checks or another demonstrated variation.",
    exceptions: "An intentionally narrow adapter, anti-corruption layer, authorization wrapper or stable extension seam may have very little code while providing valuable isolation. A module that forwards operations but owns an independently tested boundary should not be rejected for size alone.",
    supportingPublications: ["matt-pocock-skill-codebase-design","matt-pocock-skill-improve-codebase-architecture"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/engineering/codebase-design/SKILL.md","skills/engineering/improve-codebase-architecture/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
