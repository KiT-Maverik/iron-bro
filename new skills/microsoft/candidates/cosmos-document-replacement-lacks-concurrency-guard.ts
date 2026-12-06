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
    languages: ["typescript","javascript"],
    frameworks: [],
    runtimes: ["nodejs"],
    ecosystems: ["npm"],
    tools: [],
    agentEnvironments: [],
    problem: "When two requests read the same document and later replace it, the last writer can silently erase fields or counters updated by the first. Cosmos DB supports conditional writes using optimistic concurrency with ETags. The defect applies when the business operation depends on the version read, not to every unconditional document update.",
    consequences: "Lost updates can corrupt user preferences, reservations, workflow progress or inventory when concurrent writers touch the same document. Retrying without rereading can make the conflict worse.",
    detection: "Find Cosmos item read-modify-replace/upsert paths in request handlers and background jobs. Identify whether concurrent writers may update the same partition/item and whether replacements include the correct If-Match ETag or transactional conflict policy. Reproduce two reads followed by interleaved updates and verify that one stale write is rejected or safely reconciled.",
    remediation: "Use If-Match with the ETag from the read when the operation is version dependent, and on 412 conflict reread and recompute or surface a conflict rather than blindly retrying. Consider atomic patch/increment or transactional batch where appropriate, and add a deterministic concurrent-writer test.",
    exceptions: "Last-write-wins may be an intentional, documented business rule. Independent append-only events, atomic server-side operations or transactions can make per-document ETag handling unnecessary.",
    supportingPublications: ["microsoft-skill-azure-cosmos-ts"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'microsoft/skills',
    commit: '47eb3888eb42aef074fcb617931bf6e5934e45d9',
    sourcePaths: [".github/plugins/azure-sdk-typescript/skills/azure-cosmos-ts/SKILL.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
