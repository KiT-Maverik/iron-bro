import candidate1 from './agent-skill-description-omits-invocation-context.js';
import candidate2 from './agent-skill-references-required-but-not-discoverable.js';
import candidate3 from './agent-skill-changed-without-representative-execution-tests.js';
import candidate4 from './agent-skill-benchmark-lacks-comparable-baseline.js';
import candidate5 from './agent-evaluation-assertions-do-not-discriminate-failure.js';
import candidate6 from './mcp-tool-description-misrepresents-contract.js';
import candidate7 from './mcp-collection-tool-has-no-bounded-continuation.js';
import candidate8 from './mcp-response-truncation-breaks-page-boundaries.js';
import candidate9 from './mcp-tool-annotations-conflict-with-side-effects.js';
import candidate10 from './mcp-tool-forwards-unvalidated-external-arguments.js';
import candidate11 from './mcp-http-handler-reuses-stateful-server-across-requests.js';
import candidate12 from './mcp-structured-output-disagrees-with-declared-schema.js';
import candidate13 from './streamed-agent-tool-input-executes-before-complete-validation.js';
import candidate14 from './agent-loop-treats-interrupted-generation-as-success.js';
import candidate15 from './agent-privileged-actions-bypass-trusted-approval-hooks.js';
import candidate16 from './agent-prompt-prefix-changes-on-every-turn.js';
import candidate17 from './browser-test-selectors-invented-without-rendered-state-check.js';
import candidate18 from './technical-document-assumes-undocumented-reader-context.js';

/** Deliberately unregistered candidate registry for source-level review only. */
export const anthropicCandidates = [
    candidate1, // agent-skill-description-omits-invocation-context
    candidate2, // agent-skill-references-required-but-not-discoverable
    candidate3, // agent-skill-changed-without-representative-execution-tests
    candidate4, // agent-skill-benchmark-lacks-comparable-baseline
    candidate5, // agent-evaluation-assertions-do-not-discriminate-failure
    candidate6, // mcp-tool-description-misrepresents-contract
    candidate7, // mcp-collection-tool-has-no-bounded-continuation
    candidate8, // mcp-response-truncation-breaks-page-boundaries
    candidate9, // mcp-tool-annotations-conflict-with-side-effects
    candidate10, // mcp-tool-forwards-unvalidated-external-arguments
    candidate11, // mcp-http-handler-reuses-stateful-server-across-requests
    candidate12, // mcp-structured-output-disagrees-with-declared-schema
    candidate13, // streamed-agent-tool-input-executes-before-complete-validation
    candidate14, // agent-loop-treats-interrupted-generation-as-success
    candidate15, // agent-privileged-actions-bypass-trusted-approval-hooks
    candidate16, // agent-prompt-prefix-changes-on-every-turn
    candidate17, // browser-test-selectors-invented-without-rendered-state-check
    candidate18, // technical-document-assumes-undocumented-reader-context
] as const;
