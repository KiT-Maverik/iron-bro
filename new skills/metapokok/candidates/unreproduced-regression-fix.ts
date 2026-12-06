import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Import-ready seed shape, but NOT registered or approved for database import. */
const candidate = {
    slug: "unreproduced-regression-fix",
    name: "Unreproduced Regression Fix",
    summary: "A bug fix lacks a verification loop capable of reproducing the original symptom.",
    source: "ai",
    category: "RLB",
    areas: ["tests","repository"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "The proposed correction is not connected to a failing reproducer or sufficiently specific verification, so neither the root cause nor the fix can be demonstrated reliably.",
    consequences: "The repair can address the wrong defect, conceal a flaky failure or regress later without detection.",
    detection: "Trace the exact reported symptom to the changed code and verification evidence. Check that a reproducer fails on the pre-fix revision and passes after the patch, rather than passing in both states. Use an isolated integration check or recorded production trace when a deterministic local test is infeasible, and document environmental limitations.",
    recommendations: "Capture a minimal failing reproduction at the correct seam and verify it turns green after the change; document an inaccessible reproduction environment explicitly.",
    exceptions: "Some production-only or nondeterministic failures cannot be fully reproduced locally; alternate instrumentation and evidence may suffice.",
    supportingPublications: ["matt-pocock-skill-diagnosing-bugs", "addy-osmani-agent-skill-debugging-and-error-recovery", "addy-osmani-agent-skill-test-driven-development"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/engineering/diagnosing-bugs/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
