import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-012.md; database identity is allocated on import. */
const signal = {
    slug: 'fixed-static-dispatch-at-a-required-variation-point',
    name: 'Fixed Static Dispatch at a Required Variation Point',
    summary:
        'A fixed static operation hardcodes behavior where supported callers already require interchangeable algorithms or context-specific policies.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['backend'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A globally accessed or static operation implements a policy that must vary across concrete consumers, deployments, or domain contexts, yet the call sites have no explicit way to select an implementation. The problem is **a demonstrated variation requirement blocked by hardwired dispatch**, not the use of static methods itself. Pure operations, mathematical helpers, and immutable functions ordinarily do not need object-based dispatch.',
    consequences:
        '- New variants require editing the central implementation or scattering conditionals across callers.\n- Tests may need global mutation or module replacement to exercise policy variations.\n- Per-tenant or per-request behavior can accidentally use a single global policy.',
    detection:
        'Identify a static function that governs a meaningful behavior rather than a mathematical or utility operation. Find actual requirements, supported variants, or existing conditional branches that demonstrate variation. Trace callers to establish whether dispatch is hardwired and would force unrelated changes, and assess whether a parameterized pure function already solves the problem. Confirm a real extension or isolation cost; speculative future subclassing is not evidence. RG-CS-008 addresses complex conditional dispatch; prefer that existing signal if a switch is the primary defect.',
    remediation:
        'Pass the varying policy explicitly, inject a strategy/function through an appropriate composition boundary, or move domain behavior to the owning entity when its contract requires it. Select the simplest suitable polymorphism mechanism for the language (interfaces, functions, discriminated unions, dependency injection). Preserve pure static helpers where they remain stable and useful, and cover representative variants in tests.',
    exceptions:
        'Pure functions, stateless transforms, small closed sets of variants, compiled-time specialization, explicit switch-based pattern matching, and proven fixed algorithms can appropriately remain static. Never demand instance methods solely because the original book expressed a general preference.',
    supportingPublications: ['clean-code-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
