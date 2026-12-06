import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "internal-collaborator-mocking",
    name: "Internal Collaborator Mocking",
    summary: "Tests mock the system's own collaborators instead of exercising cohesive behavior.",
    source: "ai",
    category: "TST",
    areas: ["tests"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "Mocking of internal classes or functions replaces the behavior meant to be verified, so assertions mostly prove a pre-arranged call choreography.",
    consequences: "Mock expectations become coupled to topology while bugs in real collaboration remain hidden.",
    detection: "Compare the feature's observable contract with test assertions. Identify mocks of ordinary internal collaborators and call-count assertions that replace proof of output, persisted state or an external effect. Where safe, change returned behavior to see whether the suite catches it; do not confuse legitimate external-adapter interaction contracts with private call choreography. Inspect high-level mocked dependencies for lost state writes, events, registrations and initialization side effects required by the real behavior; test whether the fixture exercises a path that cannot happen in production.",
    recommendations: "Use real internal collaborators; substitute true external systems, clocks, filesystem boundaries, or other justified seams.",
    exceptions: "Heavy integrations or expensive side effects can justify test doubles when the replaced boundary is explicit and the trade-off is documented.",
    supportingPublications: ["matt-pocock-skill-tdd", "addy-osmani-agent-skill-test-driven-development", "addy-osmani-agent-skill-code-review-and-quality", "superpowers-skill-test-driven-development"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/engineering/tdd/mocking.md","skills/engineering/tdd/tests.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
