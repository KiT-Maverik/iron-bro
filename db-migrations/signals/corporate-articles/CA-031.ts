import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/corporate-articles/CA-031.md; see adjacent provenance notes. */
const signal = {
    slug: 'corporate-incomplete-trust-gate-coverage',
    name: 'Incomplete Trust Gate Coverage',
    summary:
        'A security trust check protects one privileged entrypoint but leaves another reachable path to an equivalent sensitive capability unchecked.',
    source: 'ai',
    category: 'SEC',
    areas: ['agent-workflows'],
    problem:
        'A project trust or authorization policy claims that untrusted repositories cannot cause privileged behavior. However, the check is attached to selected features, for example an explicit activation command, rather than enforced across every path leading to equivalent execution capabilities. A newer mode loader, template renderer, plugin hook or background task can bypass that guard and reach the same protected effect.',
    consequences:
        '- An otherwise correct authorization control gives false assurance while alternate paths remain exploitable.\n- Subsequent features silently widen privileged behavior without updating the trust boundary.\n- Security fixes applied to one entrypoint fail to address other routes to the sensitive operation.',
    detection:
        '- State the existing authorization invariant, the untrusted subject and the protected operation. Enumerate entrypoints that reach the protected sink, including less-obvious startup, template, plugin and mode-loading paths.\n- Map which routes invoke the trust predicate and whether each invocation is fail-closed and tied to the same subject and target operation. Test every meaningful trusted/untrusted path at the sensitive boundary, not only at public UI commands.\n- Demonstrate a reachable path that bypasses the required decision before raising a finding. An alternate route with equivalent enforced authorization or a narrower, explicitly allowed privilege is not a vulnerability.\n- When CA-030 and CA-031 identify the same execution exploit, report the complete root cause once rather than counting two defects.',
    remediation:
        '- Enforce the trust decision at a shared, hard-to-bypass sensitive boundary, supplemented by entrypoint checks as needed.\n- Centralize or share the trust-policy evaluation while retaining operation-specific least-privilege controls; ensure policy remains consistent as new features are added.\n- Add a matrix of authorization tests covering trusted/untrusted projects, each privileged operation and startup versus explicit tool invocation.',
    exceptions:
        '- Different operations can legitimately require different privilege levels; uniform gating is unnecessary where the threat model explicitly permits the operation for untrusted input.\n- A caller-validated proof of authorization can replace an entrypoint-local check when the invariant is verifiably enforced end-to-end.',
    supportingPublications: ['article-gitlab-blog-critical-rce-in-serena'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-gitlab'] as const satisfies readonly SignalSetSlug[];
export default signal;
