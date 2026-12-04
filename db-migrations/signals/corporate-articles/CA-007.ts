import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/corporate-articles/CA-007.md; see adjacent provenance notes where present. */
const signal = {
    slug: 'corporate-unverified-platform-specific-changes',
    name: 'Unverified Platform-Specific Changes',
    summary:
        'Changes to OS- or architecture-specific behavior are accepted without verification on platforms that actually execute the modified path.',
    source: 'ai',
    category: 'TST',
    areas: ['tests', 'ci-cd'],
    problem:
        'An AI agent develops on Linux/x64 while changing behavior exclusive to Windows, macOS, ARM64 or another target. Local green tests cannot exercise the changed platform-specific path, but the review may treat them as comprehensive evidence.',
    consequences:
        '- Platform-specific compilation or runtime regressions escape validation.\n- Green local checks imply a broader guarantee than they provide.',
    detection:
        '- Map touched source and conditional compilation branches to supported OS, architecture, runtime, SDK and toolchain combinations. Identify which configurations can actually execute the changed path.\n- Inspect CI evidence for compilation and behavior checks on every materially affected target, including architecture-dependent and feature-flag code, without assuming a successful Linux/x64 build covers Windows or ARM.\n- For missing coverage, choose a feasible targeted test (native runner, emulator, cross-compiler, integration fixture or documented manual verification), distinguish compilation from runtime evidence, and record the remaining blind spot.\n- Flag a significant unverified target only if it is supported and affected by the change. An explicitly unsupported platform or demonstrably platform-neutral edit is not a defect.',
    remediation:
        '- Use target-specific CI, emulation, cross-compilation or qualified manual verification appropriate to the affected code.\n- Clearly report unverified target paths rather than claiming full coverage.',
    exceptions: '- A platform is legitimately excluded when it is unsupported or a change is proven platform-agnostic.',
    supportingPublications: ['microsoft-copilot-dotnet-runtime-ten-months'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-microsoft'] as const satisfies readonly SignalSetSlug[];
export default signal;
