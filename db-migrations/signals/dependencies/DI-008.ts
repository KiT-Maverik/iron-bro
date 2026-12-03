import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/dependencies/DI-008.md. Database IDs and indexes are not authored. */
const signal = {
    slug: 'dependencies-unverified-dependency-composition-fails-on-a-supported-activation-path',
    name: 'Unverified Dependency Composition Fails on a Supported Activation Path',
    summary:
        'Registrations, assembly scans, and factory bindings cannot construct a supported application entry point, but the defect remains hidden until a particular graph is resolved.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['dependencies', 'tests'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "A production entry point depends on a dependency-composition graph that **cannot be constructed** with the available registrations, selected implementations, open-generic bindings, factory configuration, or required constructor arguments. The failure is discoverable from source and configuration, but no effective validation covers that entry point before a user or background task exercises it. For example, an auto-registered command implementation requires a collaborator that was omitted from registration, and the affected command handler is activated only for a rare operation.\n\nThe defect is **a demonstrably incomplete or invalid application composition contract**, not simply an absence of a particular DI container's `Verify` method. The compiler cannot reliably validate reflective registrations, but handwritten composition can also omit required activation paths.",
    consequences:
        '- Supported requests, jobs or plugins fail at first activation despite successful compilation and healthy unrelated routes.\n- Optional registration conventions can silently select an unintended implementation or miss closed-generic handlers, creating production-only failures.\n- An invalid wrapper chain, decorator or scope may escape tests that resolve only one representative root.\n- Troubleshooting is delayed until the relevant graph is activated and may require reconstructing runtime registration order.',
    detection:
        '1. Enumerate **supported composition roots**: controller/handler types, job processors, event consumers, plugin entry points and scheduled work. Establish the graph each can activate in actual deployment configuration.\n2. Inspect typed and stringly typed registration maps, assembly scans, open-generic registrations, factory delegates, runtime feature flags and required constructor parameters. Identify at least one **reachable** root with a missing or incompatible binding, ambiguous selection, invalid closed-generic resolution or factory activation error.\n3. Check what existing startup validation or focused activation tests actually cover. Container `Verify`, `ValidateOnBuild`, scope validation, test-only host startup and equivalent mechanisms have varying capabilities; do not assume a successful build or a single resolved controller proves every runtime graph valid.\n4. Confirm the failure by resolving the root in a safe test scope with relevant production-like configuration, or by a deterministic inspection of its registration graph. Exclude deliberately disabled features and extension points that properly signal optional unavailability.\n5. Distinguish **DI-003** when the specific root cause is an unavoidable constructor cycle, **DI-004** for a captive lifestyle, **DI-001** for consumer-side service location, and **REL-017** when the real issue is an instance accepting traffic _before unrelated asynchronous startup prerequisites finish_. Choose the most concrete primary finding.',
    remediation:
        'Make reachable root graphs part of an explicit composition contract. Validate registrations after configuration and before accepting supported work, or exercise every relevant root via startup/CI integration tests, including representative generic types, decorators, environment choices and enabled plugins. Fail with meaningful diagnostics for missing or ambiguous bindings; test factory construction and scope use where validators cannot see dynamic behavior. Keep deliberate optional extensions explicitly optional. Prefer existing framework capabilities over building a custom container or adding a second independent registration registry.',
    exceptions:
        'Some plugins are installed only after startup and their graphs are deliberately validated **upon activation** with a documented unavailable/error state. A lazy feature may fail acceptably without taking down unrelated functions when activation failure is a defined part of its contract. Static/manual composition can provide stronger compiler verification, making explicit container diagnostics unnecessary; conversely, not every container supports exhaustive eager validation. A signal requires an actual supported, misconfigured composition path and a meaningful failure exposure, not merely the absence of a test named `container.Verify`.',
    supportingPublications: ['dependency-injection-principles-practices-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'dependency-injection-principles-practices-patterns',
] as const satisfies readonly SignalSetSlug[];
export default signal;
