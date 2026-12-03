import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/angular/FE-NG-001.md; page slugs are editorial citations pending integration. */
const signal = {
    "slug": "frontend-angular-angular-effect-used-to-propagate-derived-state",
    "name": "Angular Effect Used To Propagate Derived State",
    "summary": "An Angular `effect()` copies or propagates reactive state that should be expressed as a derived value or explicit state transition.",
    "source": "ai",
    "category": "CRS",
    "areas": [
        "frontend"
    ],
    "architectureStyles": [],
    "languages": [
        "javascript",
        "typescript"
    ],
    "frameworks": [
        "angular"
    ],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "problem": "An `effect()` observes one or more signals and writes equivalent or derived values to another signal as the normal mechanism of data flow. This introduces an imperative feedback path where a declarative `computed()` signal, a `linkedSignal()` for writable dependent state, or an explicit event transition could express the intended relationship.",
    "consequences": "The copied value can temporarily disagree with its source; cyclic propagation and redundant change-detection runs may appear. Reactive updates become difficult to reason about when the destination signal is also modified independently.",
    "detection": "Trace writes inside each `effect()` and the provenance of their input signals. Determine whether the written value can be computed from the source without side effects and whether users are allowed to edit it independently. Reproduce a change where the two values diverge or a cycle occurs; do not flag effects solely because they write to something external such as storage, charts or logging.",
    "remediation": "Replace pure derivations with `computed()`. Where local state must reset or remain writable when a source changes, evaluate `linkedSignal()` or an event-owned update according to the application's Angular version and UX semantics. Reserve `effect()` for synchronization with non-reactive APIs. When refactoring, confirm that initialization, user edits and error behavior remain correct.",
    "exceptions": "Effects are legitimate for persistence, instrumentation and bridging reactive state to imperative systems. A deliberately writable model with external synchronization may require an effect; justify its ownership and avoid uncontrolled feedback loops.",
    "supportingPublications": [
        "angular-guide-signals-effect"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
