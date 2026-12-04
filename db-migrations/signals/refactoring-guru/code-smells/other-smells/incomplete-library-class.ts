import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/code-smells/other-smells/incomplete-library-class.md; historical RG-CS-021 remains provenance only. */
const signal = {
    slug: 'refactoring-guru-fragile-local-workarounds-for-missing-library-capabilities',
    name: 'Fragile Local Workarounds for Missing Library Capabilities',
    summary:
        'Project code duplicates or patches a required operation missing from a dependency instead of maintaining a coherent, compatible adaptation boundary.',
    source: 'ai',
    category: SignalCategoryCode.MNT,
    areas: ['cross-cutting'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "A project needs an operation absent from the supported version of a third-party or read-only library. Instead of owning that application-specific behavior at a clear local boundary, multiple consumers reimplement the same semantics, directly patch or monkey-patch vendor classes, or depend on incompatible ad hoc extensions. The independently maintained workarounds create **observable duplication, behavioral drift or upgrade fragility**. A library lacking a convenience method is not a code defect in the consuming project; the signal is the **project's repeated or unstable implementation response** to that limitation.",
    consequences:
        'The same workaround can be implemented inconsistently in several callers, so fixes and edge-case handling drift. Direct modification of vendor code creates upgrade conflicts; switching or forking libraries for a tiny missing operation can add avoidable maintenance and compatibility costs. A poorly chosen wrapper can itself become an unnecessary **Middle Man**.',
    detection:
        "1. Identify the required operation, the installed dependency version and its documented supported extension mechanisms. Confirm the operation is actually missing, rather than overlooking an existing library function or a deliberate narrow API.\n2. Locate concrete repository implementations of the workaround: multiple helpers, patched vendor source, monkey patches, unstable subclass overrides, repeated low-level conversions or copies of private library logic. Check actual consumers, not only the number of files.\n3. Compare their semantic requirements (time zones, validation, error handling, performance, version compatibility). Demonstrate divergent behavior, a realistic repeated-fix burden, a fragile dependency on private APIs or an upgrade break. A single well-scoped helper with correct behavior is **not** a finding even if the library cannot be modified.\n4. Check whether the missing operation properly belongs to the project's domain layer, an upstream extension or a library adapter. Distinguish APB-002 (unsustainable *fork upgrade* lifecycle), RG-CS-014 (general duplicated code) and RG-CS-018 (pure pass-through middle man). Report the most specific actionable root cause once.\n5. If no recurring/ad hoc project implementation can be identified, record the missing library feature as an external limitation or enhancement request, **not** an Iron Bro signal.",
    remediation:
        'When only one coherent operation is needed, consolidate it in a focused, tested **foreign method** or project-owned helper with explicit input and output semantics. For several related operations used by multiple clients, consider a narrow adapter or **local extension** using a supported wrapper, decorator or subclass. Prefer upstream fixes or maintained extension APIs when practical. Replace divergent call-site copies carefully, verify behavior and error cases, and test against the installed and intended upgrade versions. Avoid a generic wrapper for one trivial call or an invasive fork unless its maintenance costs are justified.',
    exceptions:
        'A single correct helper, intentionally duplicated independent domain rules, an adequately maintained and versioned fork, or a library extension with no material coupling risk may be fully appropriate. A vendor deliberately omitting a niche operation does not, by itself, imply an anti-pattern in consumer code.',
    supportingPublications: [
        'refactoring-guru-smells-incomplete-library-class',
        'refactoring-guru-introduce-foreign-method',
        'refactoring-guru-introduce-local-extension',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
