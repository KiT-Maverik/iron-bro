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
    detection: "Inspect the bug report, changed code, and test evidence; look for a red-capable test or script asserting the user's exact symptom before the fix.",
    recommendations: "Capture a minimal failing reproduction at the correct seam and verify it turns green after the change; document an inaccessible reproduction environment explicitly.",
    exceptions: "Some production-only or nondeterministic failures cannot be fully reproduced locally; alternate instrumentation and evidence may suffice.",
    supportingPublications: ["matt-pocock-skill-diagnosing-bugs"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'mattpocock/skills',
    commit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    sourcePaths: ["skills/engineering/diagnosing-bugs/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
