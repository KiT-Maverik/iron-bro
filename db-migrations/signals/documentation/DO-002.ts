import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/documentation/DO-002.md; no source ID or person is a trusted database identity. */
const signal = {
    slug: 'documentation-low-knowledge-locality',
    name: 'Low Knowledge Locality',
    summary:
        'Material usage constraints are documented away from their point of consumption without a reliable discovery path.',
    source: 'human',
    category: 'MNT',
    areas: ['documentation'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Essential usage semantics, preconditions, restrictions or domain invariants are recorded in documentation that is unlikely to be encountered when an agent locates and consumes the relevant function, type, module or interface.',
    consequences:
        '- An agent may use or modify an entity incorrectly despite accurate documentation existing elsewhere.\n- Discovering the applicable constraints requires additional search, retrieval and reasoning, and their omission may produce inconsistent implementations.',
    detection:
        "In the debate, Ousterhout proposes an interface header for `isMultipleOfNthPrimeFactor` because the function has a **side effect and a cross-call input invariant** that its name does not reveal. Martin acknowledges the warning is useful while disputing whether every interface needs comment documentation. Determine whether the contract's critical preconditions/side effects are discoverable where a legitimate consumer uses the function, through types, a readable comment or a reliable direct reference. For a prime-generation algorithm, the rationale for choosing the prime's square can also be important **when not otherwise obvious**. Do not demand Javadoc on every private helper or remove a concise accurate warning just because it duplicates part of a name.\nStart from a representative consumer task and the entity it would naturally locate or import. Trace whether the non-obvious, applicable constraints are evident from its contract, types, nearby documentation or direct authoritative references. In nearby comments, inspect whether a warning or explanation actually identifies the expression, condition or symbol it refers to; a correct comment with no discernible referent may be functionally unavailable to the reader. For comments repeating facts from a distant owner, check independently maintained duplication and prefer AR-015 where drift is the primary root cause. Evaluate the discovery path, including unrelated files or discretionary searches needed to reach essential guidance. Chapter 5's warning about non-thread-safe `SimpleDateFormat` construction is a legitimate local explanation of an important invariant, whereas a setter comment announcing a default port controlled by another module can become stale and should point to its canonical owner instead. A comment whose described bytes or variables cannot be connected to the actual expression (the PNG size-allocation example) also fails to provide useful nearby knowledge. Confirm that the missing locality creates a meaningful usage risk; physical distance, missing JSDoc or the number of comments alone is not evidence. Do not claim a numerical discovery probability without measurements.\n\nDistinction: CX-003 concerns knowledge with no suitable durable representation; CX-001 concerns assembling multiple pieces of required context. This pattern concerns whether documented knowledge is discoverable when a particular entity is consumed.\n\n**Informal interface contract check (Ousterhout, Chapter 4):** inspect whether required call ordering, lifetime, units, durability or other behavioral constraints are discoverable when a consumer reads the public interface. Signatures alone may not express these requirements. First consider types, API design and local contract documentation rather than mandating large comments. An intentionally implementation-private detail is not an undocumented usage constraint.\n\n**Cross-module discovery check (Ousterhout, Chapter 13.7):** trace an invariant or design decision spanning two or more modules (for example, status-code mappings or fencing off a recovered \"zombie\" server). Locate its single authoritative rationale and check whether developers inspecting each relevant code path can discover it via nearby, specific references. A central design note with concise references from implementation sites may be safer than independent copies; prefer a type or generator that enforces the cross-module invariant where feasible. Confirm a real discovery or incorrect-change risk rather than asking for links in every file.\n\n**Change-rationale discoverability (Ousterhout, Chapter 16):** when a bug fix or workaround depends on a subtle invariant, inspect whether the only explanation lives in an old commit message. Follow the normal path by which an agent would find and revise the current operation; if the rationale is missing from its interface, relevant code or linked design note, a later refactor may undo a necessary safeguard. Preserve git history for provenance, but place lasting constraints where current consumers can find them. Nearby comments generally age better, yet IDE documentation and specific authoritative links may also provide a reliable discovery path. When existing prose is factually wrong, prefer APSD-011 rather than reporting mere low locality.\n\n**Discoverable published API semantics (Effective TypeScript, Item 68):** inspect exported functions, classes and types whose non-obvious preconditions, return semantics, deprecation state or units are not visible in editor hover/completion or adjacent documentation. An accurate concise TSDoc/JSDoc comment with `@param`, `@returns` and `@deprecated` can put that information at the usage site. Refrain from copying types already enforced by TypeScript (Item 31/AR-015) or demanding boilerplate headers on self-evident private helpers. Confirm an actual consumer information gap before reporting.\n\n**Discoverability check (Software Engineering at Google, Ch. 3):** For a representative new maintainer or agent task, locate the maintained instructions for working with that part of the repository. Check whether necessary operational knowledge is available from the relevant module, an adjacent guide or an obvious canonical reference, rather than existing only in an unrelated chat or hard-to-find document. A separate central guide is acceptable when there is a reliable entry point; do not demand that all documentation be colocated.\n\n**Documentation entry-point check (Software Engineering at Google, Ch. 10):** start from a new consumer's likely entry point, such as a package landing page or exported API reference, and follow the actual navigation to a prerequisite, example or operational constraint. Verify that the needed instructions can be found without already knowing an internal team-specific link or jargon. A brief index that routes to a canonical guide can be preferable to duplicating complete instructions; measure the real discovery gap rather than treating a short README as deficient.",
    remediation:
        'Expose essential semantic constraints at the point of consumption using the most appropriate mechanism: expressive types or interfaces, concise JSDoc, adjacent guidance, or direct links to authoritative documentation. Ensure a comment visibly connects to the guarded operation or invariant; keep volatile external values at their canonical source rather than duplicating them. Keep detailed rationale in its canonical location and avoid independently maintained copies. Prefer a reliable discovery path over indiscriminate duplication of documentation.',
    exceptions:
        'Self-explanatory functions and types need no redundant comments. Shared documentation can remain separate when relevant usage guidance is reliably discoverable through the entity or established workflow. No universal JSDoc requirement or maximum documentation distance is implied.',
    supportingPublications: [
        'software-engineering-at-google',
        'clean-code-1e',
        'clean-code-2e',
        'a-philosophy-of-software-design',
        'effective-typescript-2e',
        'code-complete-2e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [
    'software-engineering-at-google',
    'clean-code-1e',
    'clean-code-2e',
    'a-philosophy-of-software-design',
    'effective-typescript-2e',
    'code-complete-2e',
];
export default signal;
