import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/tooling/TL-009.md; provenance in adjacent notes. */
const signal = {
    slug: 'tooling-manual-environment-preparation',
    name: 'Manual Environment Preparation',
    summary: 'Development requires repeated manual setup steps that a documented script could perform.',
    source: 'ai',
    category: 'EFC',
    areas: ['tooling', 'infrastructure'],
    problem:
        'A recurring, necessary development or workload bootstrap step depends on an undocumented or manually repeated sequence even though its essential inputs and actions could be expressed reproducibly in existing automation. This creates a hidden human or agent dependency between a clean environment and a working one. The concern is required, repeatable setup toil—not every interactive operation, and not a requirement to containerize all projects.',
    consequences:
        '- Fresh workspaces or replacement compute nodes fail in ways that existing configured machines conceal, because the manual step was never encoded.\n- Agents and maintainers repeat slow or inconsistent commands, use divergent tool versions or accidentally omit a prerequisite.\n- Recovery and scaling can require the presence of an experienced operator when the environment should be replaceable.',
    detection:
        "1. Establish a concrete reproducible target: a fresh developer checkout, CI runner, ephemeral worker or newly scheduled service instance. Record the documented setup/bootstrap entrypoint and intended prerequisites.\n2. Compare its declared image, scripts, package installations, environment provisioning and configuration with the steps actually necessary to reach a working state. Look for recurring manual SSH edits, hand-installed packages, copied files or secrets injected outside supported secret management.\n3. Verify an indispensable missing step through a clean, authorized setup or a documented repeatable failure. Assess how often it recurs and whether it creates meaningful onboarding, deployment or recovery cost.\n4. Check existing IaC, platform provisioning, package manager setup or maintained team runbooks before proposing custom automation. Distinguish one-time privileged registration, human approval and debugging from deterministic bootstrap.\n\n**Boundary:** CI-010 is about the *stability of validation inputs*; this signal is about *avoidable manual steps to construct a usable environment*. Chapter 25's replaceable-worker model motivates deterministic provisioning but does not prescribe a particular orchestration platform.",
    remediation:
        'Encode required deterministic steps in an idempotent documented setup command, versioned image, configuration management or existing provisioning system. Make prerequisites explicit and supply actionable error messages; provision secrets through approved channels rather than embedding them in scripts or images. Test from a clean environment and, where relevant, replace a worker to confirm it can recover without operator-specific customization. Prefer improving existing tooling to adding a new orchestration layer.',
    exceptions:
        'Infrequent hardware installation, interactive access approvals, legally required review and narrowly privileged operations may legitimately remain manual. An individual troubleshooting session need not be encoded as product infrastructure. For short-lived experiments, automation overhead may exceed the verified recurring burden.',
    supportingPublications: ['software-engineering-at-google', 'code-complete-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'software-engineering-at-google',
    'code-complete-2e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
