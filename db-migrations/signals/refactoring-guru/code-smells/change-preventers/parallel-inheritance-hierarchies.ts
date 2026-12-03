import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/code-smells/change-preventers/parallel-inheritance-hierarchies.md. Historical RG-CS-011 is not a database key. */
const signal = {
    slug: 'refactoring-guru-parallel-inheritance-hierarchies',
    name: 'Parallel Inheritance Hierarchies',
    summary: 'Adding a subtype in one hierarchy repeatedly forces a corresponding subtype in another.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['cross-cutting'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Two class trees mirror the same variation dimension, often because an early set of companion classes was extended by copying each hierarchy as new variants arrived. For instance, every new Document subclass requires a matching DocumentRenderer subclass solely because the renderer hierarchy encodes identical variants.',
    consequences:
        'Each new variant requires synchronized class creation and mapping, creating opportunities for missing counterpart types and duplicated fields or methods. Hierarchy growth increases maintenance cost even when neither individual class is large.',
    detection:
        'Compare subclasses and constructors across candidate hierarchies; trace two actual variant additions. Confirm that a subtype cannot be introduced in one hierarchy without a mechanical companion in another, rather than because two independent domains coincidentally have similar classifications. Inspect whether the second hierarchy contributes independent variation or merely repeats the first.',
    remediation:
        'The source suggests first making an instance of one hierarchy refer to a corresponding instance in the other, then removing the redundant classification by **Move Method** and **Move Field**. Composition with a shared strategy or explicit registration can express genuine variation more directly. Verify polymorphic dispatch, initialization and mappings against existing variants; do not collapse distinct lifecycles or ownership domains by force.\n\nWhere two independent dimensions (for example platform and rendering style) cause subclasses to multiply across combinations, **Bridge** can separate abstraction and implementation so variants compose independently. Confirm both dimensions genuinely evolve independently and that a small composition or lookup table would not suffice; do not replace one mirrored hierarchy with two speculative ones.',
    exceptions:
        'Parallel trees may serve genuinely different extension axes, generated protocol bindings or compatibility constraints. Refactoring.Guru explicitly recognizes that collapsing them can create a worse design; retain the relationship if proposed consolidation increases coupling or complexity.',
    supportingPublications: [
        'refactoring-guru-smells-parallel-inheritance-hierarchies',
        'refactoring-guru-design-patterns-bridge',
        'code-complete-2e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['code-complete-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
