import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Converted from signals/ci/CI-002.md; authored source stays frozen. */
const signal = {
    slug: 'flat-ci-quality-gates',
    name: 'Flat CI Quality Gates',
    summary: 'Every development stage runs identical expensive checks without proportional assurance.',
    source: 'human',
    category: SignalCategoryCode.EFC,
    areas: ['ci-cd'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Validation scope is not differentiated by change maturity, target branch, integration boundary or delivery risk. This can impose unnecessary checks during drafting or insufficient checks at production boundaries.',
    consequences:
        '- Intermediate iterations may consume production-grade CI resources without proportional value, while overly weak uniform gates may fail to protect higher-risk integration.',
    detection:
        "Compare validation requirements across draft PRs, review-ready changes, development integration and production integration where applicable. Assess whether each gate provides assurance proportional to the stage and risk. Distinguish gate policy from the frequency of intermediate commit-triggered execution (CI-003).\n\n**Post-integration and release-tier check (Software Engineering at Google, Chapters 23–24):** compare the goals and actual test selection at presubmit, post-submit/integration, release-candidate and deployed-environment boundaries. A small fast presubmit can legitimately omit slow or stateful integration checks, but establish where important cross-change and final-candidate risks are subsequently verified. Flag a concrete assurance gap in the intended lifecycle or disproportionately broad developer-blocking gate, not merely the absence of Google's exact four-tier pipeline. If the tested candidate materially differs from what was deployed, prefer SEG-012.",
    remediation:
        "Define progressive gates: cheap feedback during drafting, broader checks at review or development integration, and complete required checks at the production or release boundary. Choose concrete checks based on the project's risks and contracts; keep full validation available on demand when needed.",
    exceptions:
        'Chapter 31 distinguishes a development team being technically **ready** to deploy from the business actually **choosing** to deploy. A risk-based progressive gate with a full production assurance stage may honor this separation. Do not infer that multi-stage CI or deliberately delayed business approval is a defect merely because the author recommends frequent deployments.\nHigh-risk changes may need stringent checks on every relevant commit.',
    supportingPublications: ['software-engineering-at-google', 'clean-code-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'clean-code-2e',
    'software-engineering-at-google',
] as const satisfies readonly SignalSetSlug[];
export default signal;
