import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-061.md; database identity is allocated on import. */
const signal = {
    slug: 'widely-depended-on-volatile-component-has-no-stable-extension-boundary',
    name: 'Widely Depended-On Volatile Component Has No Stable Extension Boundary',
    summary:
        'A concrete component with many independent dependents changes frequently, forcing downstream adaptations because its volatile internals are exposed instead of a sustainable consumer-facing abstraction.',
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
        "A shared component is depended upon by many independently evolving consumers, yet its externally visible contract is closely tied to **concrete implementation decisions that change often**. When the implementation's representation, algorithms or policy variants evolve, changes repeatedly ripple through those dependents or require coordinated upgrades. The component is difficult to change because so many consumers depend on its concrete details, but it is unable to evolve behind a stable abstraction.\n\nChapter 20 describes this combination under the **Stable Abstractions Principle** and the _Zone of Pain_: highly depended-on, entirely concrete components can be rigid. The author explicitly says that a concrete component that is **nonvolatile**—such as a stable, widely reused string utility—is not necessarily a problem. A high dependency count, low abstract-class ratio or unfavorable graph metric alone cannot establish this finding.",
    consequences:
        '- Changes to the central implementation propagate through otherwise unrelated clients or release units.\n- Consumers encode assumptions about internal variants, representations or constructors instead of relying on a stable capability contract.\n- The producer cannot extend or replace policy safely without expensive coordinated migration.',
    detection:
        'Identify a component that is actually depended upon by many independent consumers, and verify that its exposed concrete API or types change for genuine feature, policy or technology reasons. Examine representative change histories: did an implementation change require modifications to multiple dependents, or block a compatible rollout? Trace how clients use concrete constructors, variants, fields and algorithms, and look for an existing coherent stable capability interface that could preserve their contract. Differentiate code that is simply popular and stable from code whose **expected volatility and downstream fan-out** are demonstrated. Ask whether a concrete type is intentionally the public domain contract; if so, adding an interface without any real variation may be worse.\n\nDistinguish **CC-057** (a stable consumer _imports_ a volatile dependency, the wrong dependency direction), **CC-050** (a client depends on unused members of a broad interface), **CC-052** (one change repeatedly spans release components), and **AR-009** (unneeded abstraction). This signal is specifically a **volatile concrete producer constrained by many consumers**, whether or not there is a reverse dependency or a cycle. Report one most-specific root cause for the same change propagation.',
    remediation:
        'When the existing boundary justifies it, extract or stabilize a consumer-relevant capability contract and keep changeable concrete mechanisms behind it. Introduce an adapter/factory only for genuine supported variation or migration needs, and move implementation-specific policy and representation details out of stable public APIs. Test compatibility with representative consumers, protect versioning and migration commitments, and consider whether the shared component should instead be split by actual independent usage and release needs. Verify that changes stop propagating without introducing needless wrappers.',
    exceptions:
        'Widely shared, concrete but nonvolatile utilities and well-established immutable value types can be entirely appropriate. Database schemas and protocol data models may be concrete and hard to change because of genuine external compatibility obligations; an abstract layer does not eliminate those obligations. Apps built, tested and shipped together may not need an independently stable interface. Do not report from abstractness/stability numerical metrics without real expected change and material client impact.',
    supportingPublications: ['clean-code-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
