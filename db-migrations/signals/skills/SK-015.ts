import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Agent-workflow signal derived from signals/skills/SK-015.md; PostgreSQL owns UUID/index. */
const signal = {
    slug: 'skills-independent-review-context-contamination',
    name: 'Independent Review Context Contamination',
    summary: 'A supposedly independent reviewer receives prior subjective judgments that anchor its assessment.',
    source: 'human',
    category: SignalCategoryCode.AIE,
    areas: ['agent-workflows', 'repository'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    description:
        'A supposedly independent reviewer reads the prior author’s or reviewer’s subjective grade, confidence, approval recommendation, or conclusion **before** completing its own first-pass assessment. Shared GitHub PR discussions and handoff notes can carry these anchors across agent or chat boundaries.',
    problem:
        'A new agent is asked to perform a fresh review but sees the previous agent’s numeric score (e.g. 85%) or overall verdict in the same PR. It may reuse or rationalize that judgment instead of deriving its own assessment from the changes and verification evidence.',
    consequences:
        '- The reviewer’s assessment can become anchored to a previous subjective grade, making an allegedly independent review less independent.\n- Repeated scores can create a false impression of corroboration while substantive defects remain unchecked.',
    detection:
        "For an independently requested first-pass review, inspect what the agent reads **before issuing its own assessment**. Identify prior numeric grades, verdicts, confidence scores or persuasive summaries in PR comments, handoff prompts and review documents. A repeated rating alone does not prove anchoring; confirm that the reviewer was exposed to the earlier judgment before evaluating the evidence.\n\n**Repository-evidence rule:** The candidate defect is a **review workflow that promises an independent first assessment but exposes prior subjective judgments as initial instructions/context**. Cite the independent-review requirement and the specific tool response, PR summary, prompt template or handoff that includes the earlier verdict before the reviewer assesses the implementation. Inspect whether the reviewer is actually instructed to read this material before forming its own opinion; do not treat ordinary accessible PR history as unavoidable contamination when the workflow keeps initial review blind. You do not need to prove a model's private anchoring from equal scores, and equal scores alone are not a finding. When no independent-review contract exists, earlier reviews may legitimately guide the work.",
    remediation:
        'Keep the initial independent review blind to earlier subjective scores and verdicts. Provide source changes, requirements, acceptance criteria, CI evidence and factual context without the previous agent’s overall rating. Ask the reviewer to record its own findings first; only then compare with earlier assessments and reconcile disagreements. If GitHub comments cannot be hidden, use a neutral evidence-only handoff or a separate review context that omits the subjective prior evaluation; do not imply that re-reviewing the same PR is automatically independent.',
    exceptions:
        'A follow-up specifically verifying reported defects, an appeal comparing two reviews, or an explicit consensus exercise may intentionally use earlier findings and ratings. Label that task as a comparison or targeted verification, **not** an independent blind review.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
