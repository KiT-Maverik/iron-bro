import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-011.md; database identity is allocated on import. */
const signal = {
    slug: 'unnecessary-coupling-through-misplaced-utilities',
    name: 'Unnecessary Coupling Through Misplaced Utilities',
    summary:
        'A general-purpose type, constant, or helper is owned by an unrelated specialized module, forcing consumers to depend on the wrong component.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['dependencies'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "A utility, enum, constant, shared type, or helper whose meaning is independent of one feature is declared inside that feature's class or module for convenience. Unrelated consumers must import the feature's owner merely to use the generally reusable element. The harmful property is an **unnecessary dependency edge and confused ownership**, not merely nesting or static scope.",
    consequences:
        '- Changes in a feature-specific module can affect independent consumers that only need a generic capability.\n- Package dependency direction, deployability, or tree-shaking boundaries may deteriorate.\n- Maintainers and review agents misidentify the owner of a shared concept and repeat the misplaced pattern.',
    detection:
        "Identify a supposedly general-purpose symbol and trace its definition, imports, and actual consumers. Verify that it does not logically depend on the specialized owner, and that at least one independent consumer gains an irrelevant dependency because of the location. Inspect module initialization and public entrypoints to understand whether this creates concrete coupling. A nested class used only as a private implementation detail is not a finding. Distinguish this from AR-018 (crossing a declared public API boundary), RG-CS-020 (dependence on another class's internals), and AR-017 (uncontrolled public API growth).",
    remediation:
        'Move the generally owned concept into the narrowest neutral module or package that legitimately owns its contract, and provide a stable supported entrypoint. Update imports and tests, checking cycles, compatibility, and build graph changes. When only one feature needs the symbol, keeping it local is preferable to manufacturing a shared utilities package.',
    exceptions:
        'Nested types with a real lifecycle or domain relationship, closely scoped private helpers, intentionally sealed implementations, and namespace organization that introduces no misleading coupling are valid. Splitting a file without changing dependency boundaries may provide no benefit.',
    supportingPublications: ['clean-code-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
