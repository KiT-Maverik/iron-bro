import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/refactoring-techniques/simplifying-method-calls/misleading-operation-names.md; historical RG-RT-017 remains provenance only. */
const signal = {
    slug: 'refactoring-guru-misleading-operation-names',
    name: 'Misleading Operation Names',
    summary:
        'An operation name misrepresents its effects, inputs or returned meaning, causing callers to form the wrong expectation.',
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
        "A method's name communicates the wrong capability or hides a significant behavior. Examples include `getBalance()` that mutates an account, `validate()` that silently persists data, or `load()` that only returns an already cached value. This is about a material mismatch between naming and contract, not a subjective preference for one naming convention.",
    consequences:
        'Callers may use the operation at the wrong point, miss error handling, misunderstand units or ownership, and unintentionally trigger duplicate side effects. Reviewers and agents may propagate a misleading convention.',
    detection:
        "Compare the public name with the implementation, return type, observable side effects, API documentation and representative call sites. Ask how a reasonable caller would interpret the name without reading its body, then identify a concrete incorrect expectation the name induces. Review overloaded methods and similar operations for semantic consistency. Don't flag harmless abbreviations or familiar vocabulary when behavior is already clear.",
    remediation:
        'Use **Rename Method** to state what the operation actually does, including domain meaning and meaningful effects. If the misleading name reflects mixed responsibilities, separate those first rather than only renaming. Update interfaces, overrides, call sites, documentation, serialization or dynamic dispatch references, and migration aliases where compatibility actually requires them. Test exported or reflective consumers before removing an old name.',
    exceptions:
        'Established framework hooks, protocol-mandated names and externally published APIs may be immutable or require staged migration. An intentionally domain-specific name may be clearer to project maintainers than a generic verb.',
    supportingPublications: ['code-complete-2e', 'refactoring-guru-rename-method'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['code-complete-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
