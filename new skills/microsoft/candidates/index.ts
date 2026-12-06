import candidate0 from './remote-mcp-server-accepts-unscoped-access-tokens.js';
import candidate1 from './mcp-tool-annotations-used-as-access-control.js';
import candidate2 from './mcp-list-tool-ignores-requested-page-boundaries.js';
import candidate3 from './mcp-errors-omit-actionable-recovery-context.js';
import candidate4 from './mcp-implementation-untested-through-agent-tool-use.js';
import candidate5 from './agent-side-effect-tools-execute-without-permission-gate.js';
import candidate6 from './static-byok-access-token-expires-without-session-renewal.js';
import candidate7 from './long-running-agent-session-lacks-context-window-controls.js';
import candidate8 from './agent-instance-roles-assigned-to-shared-blueprint.js';
import candidate9 from './agent-token-sidecar-exposed-beyond-local-trust-boundary.js';
import candidate10 from './production-credential-chain-can-select-developer-identity.js';
import candidate11 from './agent-sdk-skill-uses-unverified-api-contract.js';
import candidate12 from './agent-health-verdict-ignores-telemetry-coverage-gaps.js';
import candidate13 from './cosmos-document-replacement-lacks-concurrency-guard.js';
import candidate14 from './agent-evaluation-artifacts-contain-unredacted-sensitive-data.js';
import candidate15 from './agent-workflow-handoff-expands-authorized-investigation-scope.js';

/** Unregistered candidate collection; no live importer references this module. */
export const candidates = [candidate0, candidate1, candidate2, candidate3, candidate4, candidate5, candidate6, candidate7, candidate8, candidate9, candidate10, candidate11, candidate12, candidate13, candidate14, candidate15] as const;
export const candidateSlugs = candidates.map((candidate) => candidate.slug);
