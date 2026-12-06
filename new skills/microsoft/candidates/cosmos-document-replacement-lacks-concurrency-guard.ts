import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Draft editorial candidate; not a database registration. */
const candidate = {
    slug: "cosmos-document-replacement-lacks-concurrency-guard",
    name: "Cosmos Document Replacement Lacks Concurrency Guard",
    summary: "A read-modify-replace operation against a shared Cosmos DB document overwrites concurrent changes because it never checks the document ETag.",
    source: "ai",
    category: "CRS",
    areas: ["database","backend"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "When two requests read the same document and later replace it, the last writer can silently erase fields or counters updated by the first. Cosmos DB supports conditional writes using optimistic concurrency with ETags. The defect applies when the business operation depends on the version read, not to every unconditional document update.",
    consequences: "Lost updates can corrupt user preferences, reservations, workflow progress or inventory when concurrent writers touch the same document. Retrying without rereading can make the conflict worse.",
    detection: "Find Cosmos item read-modify-replace/upsert paths in request handlers and background jobs. Identify whether concurrent writers may update the same partition/item and whether replacements include the correct If-Match ETag or transactional conflict policy. Reproduce two reads followed by interleaved updates and verify that one stale write is rejected or safely reconciled.",
    recommendations: "For version-dependent read-modify-replace operations, conditional If-Match requests using the read ETag can detect stale writes. Conflict-aware rereads, server-side atomic patch operations or transactional batches are alternatives depending on the intended consistency contract.",
    exceptions: "Last-write-wins may be an intentional, documented business rule. Independent append-only events, atomic server-side operations or transactions can make per-document ETag handling unnecessary.",
    supportingPublications: ["microsoft-skill-azure-cosmos-ts"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'microsoft/skills',
    commit: '47eb3888eb42aef074fcb617931bf6e5934e45d9',
    sourcePaths: [".github/plugins/azure-sdk-typescript/skills/azure-cosmos-ts/SKILL.md"],
    status: 'integration-reviewed',
} as const;

export default candidate;
