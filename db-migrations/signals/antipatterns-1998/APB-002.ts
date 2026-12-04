import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/antipatterns-1998/APB-002.md; source document remains immutable. */
const signal = {
    slug: 'privately-modified-dependency-lacks-a-sustainable-upgrade-path',
    name: 'Privately Modified Dependency Lacks a Sustainable Upgrade Path',
    summary:
        'Application-critical behavior depends on a modified third-party component whose patches cannot be reliably reconciled with supported upstream releases.',
    source: 'ai',
    category: SignalCategoryCode.MNT,
    areas: ['dependencies'],
    architectureStyles: [],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A vendor library, reusable component or open-source package is patched, forked or locally vendored to meet a project need, but the project has no reliable way to reapply, validate or upstream those changes as maintained releases evolve. It effectively assumes ownership of a codebase without accepting or documenting the associated maintenance burden.',
    consequences:
        '- Security, compatibility and defect fixes released upstream may be difficult to adopt without losing local behavior.\n- A later dependency update can silently discard customizations or force expensive manual conflict resolution.\n- Ownership, support and incident response become unclear when a bug arises in the modified component.',
    detection:
        "Inspect patch files, vendored source directories, custom registry packages, pinned forks, build-time source rewrites and dependency replacement rules. Establish which behavior requires the modification and which upstream version the project actually uses. Trace whether patches are versioned and tested, whether upstream fixes can be merged, and whether a supported replacement or documented exit plan exists. Where feasible, compare a supported upstream upgrade with the private patch's required behavior and regression coverage. **Confirm** a material upgrade/support constraint (for example, an untracked divergent fork on a critical path) rather than flagging every dependency patch; a fork name alone is not evidence.",
    remediation:
        'Prefer supported extension hooks or upstream contributions where feasible. If a fork is necessary, maintain explicit patch ownership, provenance, upstream base/version, regression and security tests, release monitoring and a repeatable rebase/upgrade procedure. Isolate vendor-specific behavior behind a justified application boundary and regularly reassess maintenance cost. For a short-lived emergency patch, specify an owner and removal/upstream trigger.',
    exceptions:
        'Well-maintained forks, documented security hotfixes, legally required customizations, deliberate long-term self-maintenance and disposable research prototypes may justify divergence. A dormant upstream project without local modifications is a different investigation (DE-010); a dependency that is simply unused belongs under DE-006. This signal does not prohibit all forks or recommend upgrading without compatibility verification.',
    supportingPublications: ['antipatterns-1998'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['antipatterns-1998'] as const satisfies readonly SignalSetSlug[];
export default signal;
