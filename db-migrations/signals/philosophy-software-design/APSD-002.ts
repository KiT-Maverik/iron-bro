import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/philosophy-software-design/APSD-002.md; editorial slug and original chapter references are distinct from DB identity. */
const signal = {
    "slug": "philosophy-software-design-temporal-decomposition-duplicates-shared-knowledge",
    "name": "Temporal Decomposition Duplicates Shared Knowledge",
    "summary": "Modules are split by execution phase even though multiple phases must interpret the same underlying design decision or data format.",
    "source": "ai",
    "category": "ARC",
    "areas": [
        "cross-cutting"
    ],
    "architectureStyles": [
        "agnostic"
    ],
    "languages": [
        "agnostic"
    ],
    "frameworks": [
        "agnostic"
    ],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "problem": "Responsibility boundaries are chosen to mirror when work occurs (read, parse, process, write) rather than which design knowledge each component owns. Separate phases independently encode the same format, protocol rule, invariant or policy; changing that knowledge then requires coordinated edits across the phases.",
    "consequences": "- Readers and writers, or other execution stages, silently drift in their understanding of a shared format or policy.\n- Callers may need to orchestrate several dependent methods in a particular order and manage intermediate representations.\n- A supposedly local change requires cross-module edits and may leave an inconsistent partial implementation.",
    "detection": "1. Find modules named for sequential stages in a workflow. Trace the **specific knowledge** each needs, not just its call order.\n2. Confirm shared independently maintained interpretations: for example, a request reader must parse a length header to know how many bytes to read, while a separate parser also implements the same header rule.\n3. Examine whether changing a protocol or domain rule would require multiple coordinated modifications, and whether an appropriate owner could encapsulate it once.\n4. Check whether the stages instead own genuinely independent policies and use explicit stable contracts. A pipeline is not inherently an anti-pattern.\n\nThis is a specific **boundary-selection cause** of information leakage. AR-015 covers independently maintained sources of one fact generally; report only one issue for one root cause. RG-CS-012 addresses the resulting shotgun-surgery symptom rather than requiring a phase-based decomposition.",
    "remediation": "Group the parsing/serialization or other shared rule under one cohesive owner; move common policy behind a coherent operation or canonical codec. Separate true stages that have independent knowledge through stable contracts. Preserve streaming, resource constraints, error handling and testability when changing phase boundaries; do not simply concatenate all stages into one large class.",
    "exceptions": "A staged compiler, event-processing pipeline, streaming system or distributed workflow can legitimately have separate phases when boundaries reflect distinct abstractions or ownership. Independent read/write implementations may be required for deployment or language boundaries; use shared specifications, contract tests or generated definitions where consolidation is impossible.",
    "supportingPublications": [
        "a-philosophy-of-software-design"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ["a-philosophy-of-software-design"];
export default signal;
