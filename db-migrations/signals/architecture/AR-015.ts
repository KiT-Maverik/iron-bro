import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'multiple-sources-of-truth',
    name: 'Multiple Sources of Truth',
    summary:
        'A changeable fact or invariant is independently maintained in multiple places, allowing its definitions to drift.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['repository', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `One logical fact, order, schema, policy or invariant has two or more independently edited representations without a reliable synchronization contract. Examples include separately maintained runtime validation and static types, copied numeric limits in code and documentation, or duplicated ordering lists. The representations need not be textually identical: they are duplicates when they claim authority over the **same changeable fact**.

A domain fact, identity, schema or invariant is manually declared and maintained in multiple locations without a reliable derivation or verification relationship. Separate changes can silently diverge because no representation is established as the authoritative contract.`,
    consequences: `- A change can update one representation while leaving another stale, producing inconsistent validation, generation, routing or documentation.
- Consumers may rely on different answers depending on which copy they read, making failures appear environment- or entrypoint-dependent.
- Reviews and agents must manually reconcile competing definitions instead of checking one owning contract.

- A change to one source may leave types, validation, generated configuration or documentation inconsistent, producing behavior differences that local checks do not detect.
- Agents and maintainers cannot reliably determine which definition governs new work, increasing investigation and update effort.`,
    detection: `Locate every editable representation of the same fact, schema, order, permission or lifecycle rule. Trace source-of-truth ownership and update paths for code, generated artifacts, configuration, static types, schema validators, scripts and runtime consumers. Reproduce a concrete divergence or demonstrate an unguarded independent edit that can violate a required invariant. Distinguish independently meaningful domain models and intentionally denormalized read copies with explicit synchronization. Compare documented generation, schema sharing and reconciliation before alleging duplication.

**Additional source-grounded review cases (investigate, do not report without corroboration):**

**DRY by knowledge, not syntax (Secure by Design, Chapter 12):** Two different implementations (regex vs integer/length checks) may independently encode the *same* postal-code constraint and drift, despite no duplicated text. Conversely, a zip code and order number may coincidentally share \`[0-9]{5}\` syntax while representing independent rules that must evolve separately. Confirm the actual business authority and meaning before consolidating logic or alleging a duplicated source of truth.
For deployment configurations, look for the **same** password, host target or environmental fact copied across many independently edited files, such that a change requires coordinated manual updates. Distinguish repeated references to one central secret/config source from multiple independently maintained values. See REL-012 for the separate issue of test/production topology differences.
**History-aided discovery of duplicated knowledge (Tornhill, Chapter 8):** Repeated edits to \`core.clj\` and \`app.clj\` were traced to knowledge about the same supported command-line arguments maintained in parsing and application dispatch (pp. 79–81). When a codebase shows unexplained recurring co-changes, compare the exact value sets, decision tables and format rules to verify whether one invariant has multiple independently edited owners. Co-change frequency is only a search aid; if the modules perform legitimately distinct compatible roles and no same fact is independently authoritative, this signal does not apply. For a wider implicit dependency with no duplicate fact, see YCS-002.

A database enum or CHECK value list separately maintained as application menu options is another concrete instance: confirm divergent allowed values or independent update paths. SQLA-010 covers the separate design question of whether the vocabulary should evolve as reference data rather than schema metadata.

Repeated independently writable relational facts can create update anomalies; SQLA-028 provides determinant-specific diagnosis. A derived denormalized copy with controlled consistency is not a second independent source of truth.

**Repeated protocol behavior (Feathers, Chapter 21):** In the \`AddEmployeeCmd\` and \`LoginCommand\` example, multiple implementations encode the same header, command length, null-terminated fields and footer. Trace a realistic shared protocol-level change, such as a field-terminator adjustment, and verify whether independently maintained encoders would need coordinated updates. Only one shared invariant qualifies; independently versioned formats are not duplicates merely because their code resembles each other.

**Knowledge-leakage check (Ousterhout, Chapters 2 and 5):** compare separately maintained interpretations of a format, invariant or rule even when no literal constant or schema is duplicated. A meaningful signal is that changing one design fact requires matching edits across owners with no canonical dependency or contract. Identify actual change amplification or divergence risk; distinct representations generated from a single definition are normally safe. For phase-driven duplication specifically, consider APSD-002, but report the same root cause only once.

**Duplicate design-explanation check (Ousterhout, Chapter 16.4):** trace the same non-obvious invariant or architectural decision documented in multiple implementation comments and guides. Establish whether each copy is manually maintained and prone to being updated separately when code changes. Prefer one authoritative explanation with specific short references from affected sites, or derive dependent representations mechanically. Distinguish intentionally tailored guidance, independently validated external contracts, and generated documentation from unsynchronized duplicated facts. Report a concrete drift risk or contradictory interpretation, not merely repeated terminology.

**TypeScript shared-contract check (Effective TypeScript, Items 12 and 15):** identify independently duplicated callback/function signatures and object field types that must change together. Compare their consumers and change drivers, then consider a named function type, \`typeof fn\`, \`Parameters\`, \`ReturnType\`, mapped type or derived shared interface. A signature derived from one authoritative type is not a second competing source; similar signatures owned by independently evolving APIs are not automatically duplicates. Avoid DRY abstractions that impose accidental coupling.

**Coverage tables derived from finite keys (Effective TypeScript, Item 61):** when a type or interface declares a closed, owned set of options, check separately maintained dispatch/refresh/serialization policies against it. A manually listed table such as \`REQUIRES_UPDATE\` can silently omit a newly added field, so the application fails to update or invalidates the wrong cache. If each key really needs an explicit choice, derive the mapping's key domain from the authoritative type with \`Record<keyof Props, boolean>\` (or an equivalent complete mapping), and require a compiler error when keys change. Check whether omitted keys are deliberately permitted by a documented default or a separate policy; a sparse \`Partial<Record<...>>\` is not wrong when absence is meaningful. Do not insist every field change requires a table entry when behavior is intentionally generic.

**Reference-value duplication (Ambler and Sadalage, Ch. 11):** The book shows new account types and renamed lookup labels requiring edits to separately coded application enums, filters and view definitions. Trace which such copies independently claim authority over permitted values or their meanings and whether adding/changing one source leaves other consumers stale. A deliberate immutable key plus translated display label or compatible versioned adapter is not automatically a competing source of truth.`,
    remediation: `Assign a canonical owner and derive secondary views, validators or generated files deterministically where practical. At legitimate synchronization boundaries, add explicit versioning, transactional constraints, reconciliation and tests for divergent cases. Migrate consumers incrementally; avoid forcing incompatible lifecycle/ownership semantics into one shared abstraction.

**Additional source-grounded review cases (investigate, do not report without corroboration):**

Assign ownership to one canonical source and derive dependent representations where the toolchain supports it. Otherwise create an explicit synchronized boundary: version the shared contract, validate conformance with focused tests, and name the responsible owner. Remove copied changeable values from prose in favor of a stable reference plus relevant reasoning. Before consolidating, verify migration, external consumers and differences that represent legitimate independently owned rules.

For database-backed vocabularies, choose whether the database reference table or release-controlled schema owns the permitted values, then derive the UI choices and validation from that contract. For relational functional dependencies, use SQLA-028 when the fix requires separating independently writable facts, not merely synchronizing two copies. Verify an intentional change propagates without creating unrelated drift.

When repeated encoding embodies the *same supported invariant*, a small shared encoder or contract-level function can be appropriate after preserving wire-format tests. Keep command-specific fields and tags explicit; do not force unrelated protocols into a speculative common superclass.

**Derived-cache false-positive check (Ousterhout, Chapter 20.4):** the RAMCloud Buffer maintains a cached \`totalLength\` alongside chunk lengths so fetching total length does not repeatedly scan all chunks. Such **intentional derived state** is not automatically a multiple-sources-of-truth problem when a cohesive owner updates it consistently and its invariant is tested. Investigate mutation paths, concurrent updates and stale-cache risk before recommending deletion. If the cache demonstrably improves an important operation, a blanket single-representation rewrite can be a performance regression.

When multiple independent owners are manually synchronized through repeated update calls, consider one canonical state owner with notifications or an **Observer**-style subscription mechanism. The pattern is only a possible propagation mechanism: observers do not repair ambiguous ownership by themselves, and unnecessary event mirroring can create another source of truth.`,
    exceptions: `Cached projections, independent bounded contexts, replicated read models and audited snapshots intentionally contain multiple representations when update direction, freshness and conflict handling are defined. Identical-looking data with different semantics is not one logical truth. A shared generator is not automatically preferable if it creates worse coupling.

**Additional source-grounded review cases (investigate, do not report without corroboration):**

Chapter 18 again makes the key distinction: repeated code serving different business actors or change drivers is **accidental duplication**, which may be safer left separate. Before trying to create one authoritative source for similar-looking functions, identify the actual *shared fact or policy* and whether independent evolution would otherwise be harmed. Test fixtures independently expressing approved behavior are also not automatically duplicated production policy.

Chapter 8 of the second edition distinguishes **essential duplication**, where independently maintained code must evolve with one policy owner, from superficially similar but **accidental duplication** serving different actors. Sharing the latter can create the very coupling this signal aims to prevent. Chapter 9 likewise intentionally avoids calculating test oracle answers from the production tax-bracket table: independent tests are a second specification of expected behavior, not an arbitrary duplicate source to consolidate. For the specific risk of a shared production-derived oracle, see \`CC-059\`. 
An external API specification and its local adapter require separate representations; generated artifacts and immutable migration snapshots may preserve historical versions intentionally. Independent components may implement similar rules for genuinely different domains. Duplication is acceptable when a clear synchronization or compatibility mechanism prevents meaningful drift; not every repeated constant needs a shared module.`,
    supportingPublications: [
        'secure-by-design',
        'refactoring-databases',
        'software-engineering-at-google',
        'designing-data-intensive-applications',
        'release-it-1e',
        'your-code-as-a-crime-scene',
        'clean-code-1e',
        'clean-code-2e',
        'ub-mode-guide-rev-3da62bf',
        'working-effectively-with-legacy-code',
        'sql-antipatterns',
        'jlevy-lessons-spec-driven-agent-coding',
        'a-philosophy-of-software-design',
        'agent05-github-ch-types-type-entire-functions-md-14z6tv1',
        'agent05-github-ch-types-map-between-types-md-k0t1hy',
        'agent05-github-ch-recipes-values-in-sync-md-18c1p97',
        'agent05-github-ch-design-jsdoc-repeat-md-1j07i2n',
        'refactoring-guru-design-patterns-observer',
        'code-complete-2e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'secure-by-design',
    'refactoring-databases',
    'software-engineering-at-google',
    'designing-data-intensive-applications',
    'release-it-1e',
    'your-code-as-a-crime-scene',
    'clean-code-1e',
    'clean-code-2e',
    'working-effectively-with-legacy-code',
    'sql-antipatterns',
    'a-philosophy-of-software-design',
    'code-complete-2e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
