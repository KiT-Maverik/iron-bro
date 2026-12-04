import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/types/TY-022.md. */
const signal = {
    slug: 'unchecked-extensions-to-platform-object-contracts',
    name: 'Unchecked Extensions to Platform Object Contracts',
    summary:
        'Ad hoc properties added to Window, Document or other shared platform objects bypass type checking and make runtime ownership or initialization assumptions invisible.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['types'],
    architectureStyles: [],
    languages: ['typescript', 'javascript'],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "Application code attaches custom fields to shared built-in objects such as `window`, `document` or a third-party framework instance and uses `as any` or an unchecked cast to silence the missing-property error. Readers then assume that the field's name, type and initialization are established even though the compiler cannot check writes or readers consistently. A typo (`monky` instead of `monkey`) or a value of the wrong type can compile. Even a declaration augmentation can be unsound if it marks a field as always present although asynchronous initialization may not have happened.\n\nThe defect is an **unverified shared-object extension contract** with an actionable caller, not every use of declaration merging or every application-owned property. Unlike TY-001's generic assertion problem, this concern specifically spans multiple writers/readers of a shared platform object; CC-048 covers broader process-wide provider selection and should not be reported separately for the same change.",
    consequences:
        '- Typos and value-type mistakes on custom properties go unnoticed by static checks.\n- A consumer can access a property before its asynchronous initialization and fail at runtime despite a nonoptional declaration.\n- Additional application modules become coupled to hidden shared state or global platform objects.',
    detection:
        '1. Find writes or reads of nonstandard properties on `Window`, `Document`, other DOM objects, globalThis or library-owned objects, especially via `as any`, index access, or ambient declaration augmentation.\n2. Trace where the custom value is set, all readers, and whether the field is guaranteed to exist when accessed. Check the correctness of its name, value type and optionality across initialization, reload, tests and supported entry points.\n3. Demonstrate a plausible misspelled/incorrect assignment or reachable access before initialization; do not report merely because a project uses module augmentation.\n4. Check whether an intentionally owned typed context, service, symbol-keyed registry, augmentation with `undefined`, or a guarded custom interface already establishes the contract. Distinguish missing runtime validation of fetched user data (TY-013) from the custom property lifecycle itself.',
    remediation:
        'Prefer explicit application-owned state, providers or typed dependencies instead of monkey-patching shared platform objects. If a legitimate integration needs a custom property, use accurate declaration augmentation (with an optional/undefined type until initialized) or a narrowly asserted custom interface, and validate/narrow before consumers read it. Keep writes and reads consistent and provide focused tests for pre-initialization and missing-field paths. Remember that TypeScript declarations do not create runtime fields.',
    exceptions:
        'Some browser extension APIs, existing framework integrations, test shims or well-scoped plugins legitimately augment globals or platform objects. A clear contract with verified initialization can be correct even if its storage is globally reachable. Do not require invasive dependency injection solely to replace an intentional, type-safe extension, and avoid duplicate findings with generic assertions or global-state signals.',
    supportingPublications: ['effective-typescript-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['effective-typescript-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
