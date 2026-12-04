import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-057.md; database identity is allocated on import. */
const signal = {
    slug: 'stable-component-depends-on-a-volatile-implementation-boundary',
    name: 'Stable Component Depends on a Volatile Implementation Boundary',
    summary:
        'A widely depended-on, difficult-to-change component imports a deliberately fast-changing component, constraining changes that should remain locally releasable.',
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
        "A component intended to evolve frequently becomes a source dependency of a heavily depended-on, slower-moving component. Chapter 3's rental-catalog example shows a high-level policy initially depending on changes to lower-level catalog items, increasing recompilation or redeployment burden; progressively inverting dependencies enables independent component delivery. This is a second illustration of a justified stability boundary, not proof that every Java dependency necessarily triggers a rebuild. This reverses the intended stability relationship: changing the volatile component now requires coordination, validation, or release approval from consumers that are substantially harder to change. Here **stability means resistance to change due to dependency obligations**, not simply a low observed commit frequency.",
    consequences:
        '- Experimental adapters or fast-evolving feature modules become difficult to modify independently.\n- A stable public platform package must update or revalidate when internal fast-changing details move.\n- Teams work around the coupling with compatibility layers or shadow copies of rapidly evolving types.',
    detection:
        'Identify intended independent component ownership and actual dependency graph directions. Use incoming/outgoing dependencies, release consumers, ownership and change histories to identify one component with high change cost and another intentionally volatile component it imports. Confirm the coupling through a concrete blocked change, forced release, or fragile compatibility obligation. A numerical instability metric alone is a **screening cue**, not proof of a defect. Distinguish **CC-051** (dependency cycles), **CC-054** (business core importing outer technology), and **CC-052** (frequent co-changes across release boundaries).',
    remediation:
        'If separation is warranted, move stable contracts toward the stable consumer or an appropriately owned shared component; have volatile implementations depend on those contracts instead. Invert source-code dependencies without necessarily changing runtime call direction. Alternatively merge the components if the supposed independent release boundary is artificial. Check the resulting graph, API ownership and representative releases for fewer forced changes.',
    exceptions:
        "Chapter 20 adds an important qualification to raw stability metrics: a very concrete, highly depended-on **nonvolatile** component (for example, a mature string library) may be perfectly healthy. By contrast, a concrete component that must change frequently under many consumers is problematic even without a wrong-direction source import; that separately diagnosable case is **CC-061**. Do not create a finding from the instability ratio or distance-from-main-sequence metric alone.\nA stable platform can legitimately depend on a volatile implementation when the implementation's contract is stable, changes are hidden, and consumers are demonstrably unaffected. Some applications ship and evolve all components as one unit. Do not refactor solely because calculated graph stability points in a disfavored direction.",
    supportingPublications: ['clean-code-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
