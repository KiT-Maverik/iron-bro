import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/mcp/MC-002.md. Historical MC-002 is not a database key. */
const signal = {
    slug: 'mcp-excessive-agent-tool-exposure',
    name: 'Excessive Agent Tool Exposure',
    summary:
        'Exposing unrelated MCP tools to agents increases context and tool-selection overhead without helping their current tasks.',
    source: 'human',
    category: SignalCategoryCode.AIE,
    areas: ['mcp', 'agent-workflows'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Numerous irrelevant MCP or other tool definitions are supplied to agents during tasks that do not require them, instead of being exposed selectively.',
    consequences:
        '- Eagerly loaded tool definitions consume input tokens and context capacity.\n- Tool discovery and selection can require unnecessary reasoning and retrieval, increasing the opportunity for irrelevant or inappropriate tool selection.',
    detection:
        "Inspect project and client configuration where available, then examine the tools actually exposed for representative narrow tasks. Distinguish configured servers, available tools and definitions actually loaded into context. Assess relevance, eager versus lazy loading, and observable selection overhead. Measure token costs when available; server count alone does not establish a defect. If actual exposure cannot be observed, report the risk as unverified.\n\nProvider-backed follow-up: for a representative workload, inspect whether names/descriptions are eagerly injected into the model or retrieved on demand; compare task success and tool-selection errors as well as token overhead. Anthropic's tool-design guidance supports selective, task-relevant exposure rather than a fixed count of MCP tools.",
    remediation:
        'Scope tool exposure by task, use on-demand discovery where supported, and avoid eagerly loading irrelevant definitions. Preserve useful integrations and evaluate actual overhead before removing configured servers.\n\nDistinction: MC-003 concerns overlapping capabilities without selection rules; MC-004 concerns excessive permissions. This pattern concerns context and tool-selection overhead even when tools are distinct and appropriately permissioned.\n\nPrefer selective or progressive tool discovery when supported, and preserve discoverability of genuinely required operations. Do not hide relevant tools merely to shrink a list.',
    exceptions:
        'Many configured integrations may be appropriate when tools are loaded lazily or consistently relevant to the task. No universal maximum number of MCP servers is implied.',
    supportingPublications: [
        'anthropic-research-writing-tools-for-agents',
        'anthropic-research-effective-context-engineering-for-ai-agents',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-anthropic'] as const satisfies readonly SignalSetSlug[];
export default signal;
