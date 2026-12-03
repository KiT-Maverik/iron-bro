import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/testing/TE-031.md; source ID TE-031. */
const signal = {
    slug: 'duplicated-test-fixture-and-verification-mechanics',
    name: 'Duplicated Test Fixture and Verification Mechanics',
    summary:
        'Repeated setup or assertion implementation across distinct tests causes unrelated changes to require coordinated edits.',
    source: 'ai',
    category: SignalCategoryCode.TST,
    areas: ['tests'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Several tests independently reconstruct the same nontrivial object graph, data defaults, teardown behavior or outcome-comparison algorithm even though the duplicated mechanics are not part of the behavior each test intends to explain.',
    consequences:
        '- A fixture API or schema change requires the same maintenance in many tests.\n- Inconsistent copies of setup or verification logic can produce conflicting expectations and brittle tests.\n- Large incidental setup hides the variable inputs that matter for each scenario.',
    detection:
        "Compare tests with **different regression guarantees** for repeated substantial setup, teardown or verification _implementation_, not merely similar case names. Identify which repeated details require coordinated edits and whether the duplication is sufficiently stable to merit a shared abstraction.\n\nChapters 20, 21 and 24 offer Creation Methods, Custom Assertions, Test Utility Methods, Test Helpers and Testcase Superclasses. Inspect the proposed helper's scope: will it hide scenario-defining inputs, introduce a broad inherited dependency graph or make a test harder to understand? A generic shared `setUp` can create a new General Fixture problem (TE-026). TE-013 instead covers **duplicate behavioral scenarios**; TE-035 covers incorrect nontrivial shared assertion logic. A few visible repeated lines may be intentional and clearer.",
    remediation:
        'Extract cohesive fixture construction, teardown or comparison mechanics into focused helpers/creation methods/custom assertions. Keep values that determine each expected outcome explicit; place helpers close to the owning tests, and prefer composition to a universal test superclass when dependencies span unrelated modules. Check nontrivial custom assertion code with deliberate passing/failing examples (TE-035), and retain harmless short duplication when abstraction adds more coupling than it removes.',
    exceptions:
        'A few short duplicated lines may be clearer and less coupled than a framework of test abstractions. Tests with intentionally different starting states or independent implementations may need similar-looking but separate setup.',
    supportingPublications: ['xunit-test-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['xunit-test-patterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
