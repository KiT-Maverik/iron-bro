import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-052.md; database identity is allocated on import. */
const signal = {
    slug: 'repeated-co-changes-cross-independent-component-release-boundaries',
    name: 'Repeated Co-Changes Cross Independent Component Release Boundaries',
    summary:
        'Modules that routinely change for the same domain reason live in separate independently released components, forcing repeated coordinated validation and releases.',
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
        'A single recurring domain change consistently requires synchronized edits across multiple components that are meant to be separately built, validated, versioned, or deployed. This can indicate that code changing for one reason was split across the wrong component boundary. The failure is **observed release/change coordination**, not simply having a code change touch two packages.',
    consequences:
        '- Related changes require lockstep component releases and cross-repository or cross-package coordination.\n- Consumers temporarily observe incompatible versions or require complex compatibility shims.\n- Teams cannot confidently validate or ship one logical change within its intended ownership boundary.',
    detection:
        'Chapter 24 links component isolation to independent team work and easier deployment, but does not require microservices for every team. If a supposedly independent release unit repeatedly needs synchronized changes or deployment coordination for the same feature policy, investigate the actual component/ownership boundary; intentional single-release monoliths remain valid.\nReview multiple representative feature or bug-fix histories. Identify recurring co-changes for the same reason, the ownership of each component, and version/deployment constraints they create. Determine whether shared contracts legitimately span the boundary or whether an implementation responsibility is misplaced. Check realistic alternatives against the **Common Reuse Principle**: grouping all frequently changed modules together could burden consumers who use only part of them. Distinguish from **RG-CS Shotgun Surgery** (source-level dispersed edits) and **AR-015** (duplicate canonical facts); report the specifically evidenced component-release problem.',
    remediation:
        'Reconsider component ownership around independently changing policies. Co-locate truly inseparable implementation pieces, define a stable contract at a meaningful boundary, or make a coordinated multi-component release explicit when separation remains justified. Test version skew and the smallest supported independent release unit before moving code.',
    exceptions:
        'Chapter 20 presents component cohesion as a **tension**, not a single command: grouping modules for common closure can conflict with the Common Reuse Principle when clients then need unrelated parts of one release. Evaluate both actual same-reason change histories and independently consuming clients before recommending co-location.\nCross-cutting changes, schema migrations, security patches, and deliberate protocol evolution may span components appropriately. Do not infer poor modularity from one coordinated change or from a monorepo that happens to publish several packages together.',
    supportingPublications: ['clean-code-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
