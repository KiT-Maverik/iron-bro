import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'embedded-application-policy-coupled-to-device-or-rtos-details',
    name: 'Embedded Application Policy Coupled to Device or RTOS Details',
    summary:
        'Reusable embedded processing directly imports device registers, chip-specific compiler constructs or OS APIs, causing avoidable hardware-bound changes and preventing useful off-target tests.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['infrastructure', 'backend'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `A component that implements **reusable application behavior**—message parsing/dispatch, measurement calculation, sensor-independent device policy or workflow state—also directly depends on target-specific peripheral registers, vendor compiler extensions, pin assignments, proprietary integer headers, or RTOS primitives. Consequently, changing the board, processor, toolchain or operating system requires altering business policy that should have remained unchanged. The issue is **an unintended dependency across a meaningful hardware/software boundary**, not the existence of low-level firmware.

For example, an application message dispatcher lives beside UART register access and uses that concrete serial device to receive its messages. A calculation may import a processor-specific header defining \`Int_16\` and \`Uint_32\` differently for different DSP targets, preventing an ordinary host compiler from executing its logic safely.`,
    consequences: `- A board/RTOS change forces edits throughout stable business processing, expanding change and regression scope.
- Meaningful business rules cannot run in host-side tests, or off-target tests silently use incorrect types, sizes or mock behavior.
- Hardware defects or late availability of target boards block verification of otherwise hardware-independent algorithms and message handling.`,
    detection: `1. **Find an independently meaningful application responsibility**, such as a packet/message parser, transformation, measurement algorithm, use-case controller or persistence-agnostic policy. Establish which portions must really access silicon or OS services.
2. Inspect its source and public headers for concrete peripheral register names, \`ISR\`/interrupt hooks, MCU SDK types, vendor toolchain pragmas/extensions, RTOS calls, device-specific includes and scattered \`#ifdef BOARD_...\` selectors. Trace transitive imports too; a thin wrapper that re-exports all vendor declarations may not isolate the dependency.
3. Identify a real or credible alternative target (new board, compiler version, simulator, host test runner, different RTOS) and determine what must change or cannot run. Verify actual API/type incompatibility, test limitations or harmful change spread; **do not flag direct register access in the intentionally device-specific driver itself**.
4. Check whether a cohesive **HAL** (hardware abstraction layer), **PAL** (processor abstraction layer), **OSAL** (operating-system abstraction layer), standard-width type interface or small application-owned port would isolate those details without adding unacceptable real-time overhead or hiding a necessary device capability.

Distinguish **CC-009** (a higher-level base abstraction imports concrete derivative types), **CA-004** (a stable component depends on more volatile modules generally), **TE-006** (the independent algorithm is effectively untestable because of production design), and **RG-CS-014** (one repeated policy/conditional duplicated across multiple files). For the same hardware-leakage root cause, select the most diagnostic signal instead of reporting all of them.

**Hardware replacement evidence (Appendix A):** in 4-TEL's service-area computer, modem control was scattered among business and UI code rather than behind a reusable device interface. When a new modem required a radically different command protocol, developers resorted to interpreting old bus writes and rewriting them into new sequences in one low-level routine. For a similar codebase, trace whether a new device protocol forces domain policy edits or an unsafe compatibility translator; avoid assuming a local driver adapter with direct register usage is itself defective.`,
    remediation: `Move hardware and OS interactions into appropriately owned, narrowly exposed firmware/adapter modules. Let the application policy use a **small behavior-oriented interface**—for example, acquire a measurement or transmit a message—rather than require a register address or RTOS-specific buffer type. Encapsulate board/processor selection in an approved driver, HAL/PAL/OSAL, build configuration or composition root. Use standard-width portable types where supported, and verify type sizes, ABI and performance against the target toolchain.

Add meaningful **off-target tests** for independent application logic while keeping on-device tests for drivers, interrupts, timing, DMA, real concurrency and end-to-end hardware behavior. Measure code size, latency, jitter and memory before adopting layers in constrained systems.`,
    exceptions: `Low-level interrupt handlers, bootloaders, memory-mapped drivers, signal-timing loops and chip-specific firmware necessarily use register and RTOS details. A single fixed-chip product with severe timing or size constraints may justify deliberate direct access and documented test tradeoffs. Some vendor headers or real-time primitives have no safe behavior-preserving abstract equivalent. A \`#ifdef\` confined to one hardware adapter or toolchain configuration is not inherently problematic. Do not promise host tests can verify electrical timing or hardware safety.`,
    supportingPublications: ['clean-architecture'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-architecture'] as const satisfies readonly SignalSetSlug[];
export default signal;
