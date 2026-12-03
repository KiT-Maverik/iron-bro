import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/mcp/MC-003.md. Historical MC-003 is not a database key. */
const signal = {
    slug: 'mcp-redundant-agent-tooling',
    name: 'Redundant Agent Tooling',
    summary: 'Multiple overlapping tools expose the same capabilities without clear selection rules.',
    source: 'ai',
    category: SignalCategoryCode.AIE,
    areas: ['mcp', 'agent-workflows'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: 'Several MCP integrations expose the same operations with no clear preference.',
    consequences:
        '- Agents can invoke the wrong backend, duplicate side effects, bypass an intended read-only path or waste calls attempting equivalent APIs.\n- Divergent authorization and error semantics make retries and fallback choices unpredictable.',
    detection:
        '- Inventory operations actually exposed to the agent for representative tasks, including input/output contracts, side effects and permissions. Configured but unavailable integrations are not evidence of duplication.\n- Identify genuinely interchangeable operations and inspect the routing policy, tool descriptions and fallback behavior. Exercise ambiguous tasks to see whether the wrong operation is chosen or duplicate effects occur.\n- Confirm a consequential lack of selection guidance, not just overlapping names. A single unique tool with an unclear contract belongs to AI-007.',
    remediation:
        'Define selection rules based on authority, side effects, data scope and failure behavior. Prefer one public capability where alternatives are truly indistinguishable; otherwise expose a dispatcher or explain when each provider is correct. Verify choices on representative tasks before dropping useful fallbacks.',
    exceptions:
        'Overlapping capabilities can be intentional for resilience, independent verification, tenant-specific providers or fallback when an effective selection policy exists. Do not remove them merely to minimize tool count.',
    supportingPublications: ['anthropic-research-writing-tools-for-agents'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-anthropic'] as const satisfies readonly SignalSetSlug[];
export default signal;
