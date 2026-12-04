import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/software-engineering-google/SEG-002.md (original ID SEG-002). */
const signal = {
    slug: 'stale-authoritative-engineering-documentation',
    name: 'Stale Authoritative Engineering Documentation',
    summary:
        'Documentation presented as current prescribes behavior or procedures that contradict the maintained implementation.',
    source: 'ai',
    category: SignalCategoryCode.MNT,
    areas: ['documentation', 'repository'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A current-looking, authoritative guide or code comment describes an API contract, setup command, workflow, configuration, invariant or operational procedure that has materially changed. Unlike missing documentation, the existing instructions affirmatively mislead readers. The underlying weakness is an unmanaged change relationship between implementation and documentation, not the mere age of a file.',
    consequences:
        '- Agents and engineers follow invalid procedures, introduce inconsistent implementations or break an invariant while relying on apparently official guidance.\n- The same wrong advice is repeatedly propagated as the supposed canonical practice, increasing debugging and onboarding costs.',
    detection:
        "1. Identify a consequential assertion in a current guide, README, API comment or runbook, and the source code, configuration, scripts or tests that should support it.\n2. Verify an actual contradiction against the maintained implementation: e.g., a documented command invokes a removed script, a contract describes a retired parameter, or a comment states an outdated operational precondition.\n3. Check the document's declared version, intended release, status and ownership. Historical/archived material and intentionally forward-looking designs must not be treated as current instructions.\n4. Evaluate whether normal consumers would be directed to this document and whether the mismatch matters. The absence of a documentation freshness timestamp, link or review process is not sufficient evidence.\n\nDistinguish DO-002 (important accurate guidance exists but is hard to find), DO-003 (a requirement is difficult to trace to code), and AR-015 (two separately authoritative definitions can drift). Prefer the narrower demonstrated failure; do not report all of them for one contradiction.",
    remediation:
        'Correct or retire the inaccurate guidance, preserve the intended contract, and link to the implementation or canonical source where helpful. When economically justified, validate executable examples, referenced commands, generated contracts or other verifiable assertions in CI. Give important shared guidance clear ownership and a low-friction update path rather than copying changeable facts into several documents.',
    exceptions:
        'Clearly labeled historical versions, migration guides for old releases and design documents explicitly describing proposed behavior are not stale merely because current code differs. Small, harmless editorial inaccuracies may warrant routine cleanup without an engineering signal. Separate documentation systems are acceptable if their essential guidance is maintained and discoverable.',
    supportingPublications: ['software-engineering-at-google'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['software-engineering-at-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
