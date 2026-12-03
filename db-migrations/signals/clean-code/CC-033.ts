import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-033.md; database identity is allocated on import. */
const signal = {
    slug: 'unspecified-external-dependency-dictates-application-design',
    name: 'Unspecified External Dependency Dictates Application Design',
    summary:
        'Code is coupled to assumptions about an unavailable or undefined provider API instead of a stable consumer-owned seam with explicit unknowns.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['api', 'dependencies'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'An external service, subsystem or integration API is not yet specified, but application code embeds speculative request shapes, initialization sequences or provider-specific types throughout its core. Each change in the eventual provider contract causes widespread rework. Clean Code illustrates a consumer-defined `Transmitter` interface and a future adapter that keeps the communication controller independent of the still-unknown API. The issue is **premature spread of uncertain provider assumptions**, not designing a provisional interface at all.',
    consequences:
        "- The external implementation's eventual design forces edits across domain modules rather than at one seam.\n- Teams confuse invented interface details with confirmed provider guarantees.\n- Focused application tests cannot run until the external API is available, blocking otherwise independent work.",
    detection:
        "Chapter 26's Transmitter case starts from an externally undefined hardware interface but lets application code name the **consumer-needed operation** before the vendor API exists; the later TransmitterAdapter translates it. Check whether unknown transport parameters have been spread into unrelated domain modules, versus isolated behind a small testable client-owned port. A fake transmitter can test the controller, but must not be misrepresented as evidence that the future real integration already conforms.\nIdentify an explicitly pending, unstable or not-yet-defined provider dependency. Search application code for unverified provider-specific types, guessed response formats or workflow sequences; compare them to actual agreed requirements and decision records. Check whether application operations could be expressed in narrow domain terms while a fake or pending adapter stands in for the unknown part. **Confirm** meaningful change spread or test coupling, not just a small provisional connector. Distinguish from **CC-031** (a known broad third-party interface leaking everywhere), **CC-013** (a hidden cross-component capability assumption) and **AR-010** (speculative optional features).",
    remediation:
        'Define a small application-owned port describing only required operations and documented assumptions, and make provider-specific decisions at one adapter. Use a fake conforming to that contract for consumer tests, then create boundary tests when the real provider becomes available. Document unresolved semantics so agents do not mistake guesses for published provider behavior; update the adapter and contract when authoritative information arrives. Keep the seam as small as current needs permit.',
    exceptions:
        "Very small experiments, one-time integrations, or applications whose entire domain is defined by a vendor's API may reasonably use provisional provider structures directly. An abstraction that only mirrors a guessed external API adds no value; avoid building elaborate adapters before requirements justify them.",
    supportingPublications: ['clean-code-1e', 'clean-code-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-1e', 'clean-code-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
