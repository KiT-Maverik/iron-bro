import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'unnecessary-data-transformation',
    name: 'Unnecessary Data Transformation',
    summary: 'Data is repeatedly mapped between near-identical structures without a meaningful boundary or purpose.',
    source: 'ai',
    category: SignalCategoryCode.MNT,
    areas: ['backend', 'api'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `Data is mapped through near-identical intermediate structures without a meaningful contract boundary.`,
    consequences: `- Each conversion adds code paths and opportunities for accidental information loss.`,
    detection: `Follow repeated data conversions and identify stages with no distinct boundary. Distinguish a redundant sequence of mappings within one contract from two intentionally separate contracts, such as a persistence record and a view model, whose shapes happen to coincide today. Trace expected independent changes to presentation and storage before proposing to delete a conversion; avoiding a copy can introduce direct database-schema coupling into the UI.

**Chapter 20 DTO boundary check:** when considering removal of a map between domain \`Entity\` data and use-case request/response data, verify whether the domain entity's critical business lifecycle differs from the application's transport-facing contract. The chapter cautions that including Entity references directly in use-case response models can couple change drivers and carry unintended extra data. This supplies another valid exception to treating similar fields as gratuitous duplication.

**Boundary justification (Chapters 22–23):** Before removing a transformation, identify whether the source is a database-specific row, application output data, a presenter-formatted view model or an external service payload. The chapter's Date/Currency-to-string and display-flag examples are intentional adaptation for a UI contract, while database rows should not leak into use-case policy. Check whether skipping conversion would introduce dependency on an outer framework format.

**Data-shape separation check (Chapter 30):** when considering deleting conversions between relational rows, application/domain structures and API responses, verify whether the mappings decouple the business data model from the relational storage model. The same fields may represent distinct schema-evolution and persistence concerns. Conversely, a chain of identical DTO-to-DTO copies within the same contract remains a candidate for simplification.

Trace the value from source to consumer and list what each conversion enforces: field meaning, units, serialization, permission, validation, versioning or module ownership. Compare input/output contracts and track whether a representative field change requires synchronized mapper edits. Confirm that a step has no distinct semantics or prevents no actual coupling; two similar structures across a public API or trust boundary may be intentionally different. Compare \`RG-DP-004\` when the real issue is missing vendor translation rather than excessive mapping.`,
    remediation: `Remove redundant transformations and keep mappings only at meaningful boundaries.

Preserve explicit application request/response models or a narrow mapping when that prevents business Entity behavior, storage details or excess domain data from escaping into the delivery contract. Simplify only redundant intermediary models that protect no distinct change/trust boundary.

Retain one focused mapping at a real presentation, persistence or service boundary; remove only stages that do not isolate different consumers, invariants or change drivers. A prepared view model can keep rendering thin, but should not trigger endless DTO copies in a small application.

Preserve a mapping where it prevents physical table/row constraints, ORM metadata or storage-specific shapes from leaking into stable business policy. Remove only conversions with no genuine storage, domain or trust boundary; assess query performance separately.

Remove only mappings without a meaningful contract, then expose the stable internal representation directly where ownership permits. Keep one deliberate adapter for incompatible provider protocols, external DTO versions or trust-level conversion, and retain validation at entry points. Test round-trip data, nullability, errors, numeric units and public compatibility before removing intermediate types.

An **Adapter** is valuable when it translates meaningfully different data, error, lifecycle or protocol contracts at an actual boundary. Conversely, a sequence of near-identity adapters that merely renames fields and introduces repeated mappings may constitute **Unnecessary Data Transformation**. Keep transformations that enforce a real dependency or trust boundary.`,
    exceptions: `DTOs, serialization and trust-boundary mapping can intentionally convert similar shapes. A separate UI view model and DB record can be justified even with identical current fields: they may change for different reasons. Verify that the mapping protects a real layer, consumer or evolution boundary rather than merely rearranging aliases.

**Clean Architecture source note (Chapter 16):** Robert C. Martin, *Clean Architecture*, Chapter 16 (supplied PDF pp. 128–130), warns that a screen view and a database record may look identical while representing different policy/detail layers that will evolve independently. This supports the **exceptions and false-positive boundary** of AR-016: removing a seemingly duplicate transformation can destroy a valid layer separation. The book does not endorse additional mapping layers lacking meaningful contracts.

**Clean Architecture source note (Chapter 20):** Robert C. Martin, *Clean Architecture*, Chapter 20 (supplied PDF p. 156), distinguishes use-case request/response structures from reusable Entities and warns against passing Entity objects through those models simply because they share fields. This strengthens **AR-016**'s false-positive rule: an intentional transformation between separately evolving contracts can be useful even if the shapes initially match. The author does not recommend unlimited copies of data.

**Clean Architecture source notes (Chapters 22–23):** Robert C. Martin, *Clean Architecture*, Chapter 22 (supplied PDF pp. 164–166) demonstrates \`OutputData → Presenter → ViewModel\` and explicitly forbids leaking database row types inward; Chapter 23 (pp. 168–169) makes the presenter responsible for formatting dates, currencies and flags, while data mappers remain near persistence. These examples support **AR-016**'s exception for genuinely different contracts, not automatic approval of every conversion.

**Clean Architecture source note (Chapter 30):** Robert C. Martin, *Clean Architecture*, Chapter 30 (supplied PDF pp. 209–211), explicitly distinguishes the architectural significance of a domain data model from the low-level relational/file storage representation. This provides a **false-positive exception** for AR-016: a storage-to-domain mapping may be necessary even when the structures look alike; the chapter does not endorse unlimited redundant mappers.`,
    supportingPublications: ['clean-architecture'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-architecture'] as const satisfies readonly SignalSetSlug[];
export default signal;
