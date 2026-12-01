import { AddSignal_Input_Schema, AddSignal_Output_Schema } from './addSignal';
import { GetSignals_Input_Schema, GetSignals_Output_Schema } from './getSignals';
import { GetSignalsPremium_Input_Schema, GetSignalsPremium_Output_Schema } from './getSignalsPremium';
import { Report_Input_Schema, Report_Output_Schema } from './report';

/**
 * Reuse this short mission statement as MCP server initialization instructions.
 * Tool descriptions below give task-specific guidance without a redundant
 * "rules" tool that an agent would have to remember to call first.
 */
export const IRON_BRO_MCP_INSTRUCTIONS = [
    'Iron Bro provides engineering signals to investigate, not automatic verdicts or universally forbidden practices.',
    'Use get_signals to look for risks applicable to the project; inspect the implementation and legitimate exceptions, present evidence to the review owner, and obtain their disposition before reporting. The owner may be the coordinating human or orchestrator; never decide their verdict or remediation on their behalf.',
    'Reporting outcomes helps improve the catalog by distinguishing relevant signals, false positives, skipped checks and actual fixes. Free users must report a previous delivery before requesting another. Premium users are not required to report.',
    'Ask the human for permission before sending findings, company details or other potentially identifying project context. Use skipped or withheld honestly; do not fabricate any review result, company, model, agent harness or framework.',
    'get_signals and get_signals_premium return totalMatches, hasMore and nextCursor for fixed-filter keyset pagination; use the returned token unchanged and only when another batch is useful. Each Free page still requires its own completed, consented report before the next call.',
    'If an important recurring engineering issue is missing, propose it with add_signal. It enters a moderation queue, not the public catalog. Confirm whether supporting publications and a consenting reporter exist; provide explicit null when not available. Ask separately whether the named reporter is the authenticated human and consents to account linkage for contributor statistics; set attributeToMyAccount to false unless explicitly agreed.',
    'Never submit raw source code, secrets, repository names, internal file paths or identifying logs through these tools.',
].join('\n');

export const MCP_TOOL_DEFINITIONS = {
    get_signals: {
        name: 'get_signals',
        title: 'Review free engineering signals',
        description: 'Find relevant context-dependent AI-generated-code review signals to investigate, filtered by exactly one required category (e.g. ai-engineering, api, backend, database, cloud, performance, observability, reliability, accessibility, mobile, data-engineering or other) and optionally architectureStyles and project technologies; these are not universally wrong anti-patterns. Free use requires a report of the previous request before additional signals can be issued. REPORT_REQUIRED explains pending checks; request consent and report checked, skipped or withheld honestly. Use size (1–10, default 10) and the opaque nextCursor for the following page with unchanged filters; the response includes totalMatches and hasMore. Do not construct cursors. No repository upload is needed.',
        inputSchema: GetSignals_Input_Schema,
        outputSchema: GetSignals_Output_Schema,
        annotations: { readOnlyHint: false, openWorldHint: false },
    },
    get_signals_premium: {
        name: 'get_signals_premium',
        title: 'Review premium engineering signals',
        description: 'Retrieve Iron Bro coding signals filtered by exactly one required category, optional architectureStyles, and project technologies when the server verifies an active subscription. No compulsory report; voluntary, consented reports improve signal relevance. Use size (1–10, default 10) and nextCursor from the preceding page with unchanged filters; totalMatches and hasMore indicate whether further results exist. Never construct cursors or claim premium entitlement from agent-supplied data.',
        inputSchema: GetSignalsPremium_Input_Schema,
        outputSchema: GetSignalsPremium_Output_Schema,
        annotations: { readOnlyHint: false, openWorldHint: false },
    },
    report: {
        name: 'report',
        title: 'Report signal review results',
        description: 'Submit partial or complete, consented feedback on previously delivered signals after inspection, presentation to the review owner and their disposition; never invent the owner verdict. Accurate confirmations, false positives, skipped and withheld outcomes all improve catalog statistics. Do not guess your model/harness, fabricate findings or disclose secrets. Continue until all checks, six context facets and company answer are recorded for a free review.',
        inputSchema: Report_Input_Schema,
        outputSchema: Report_Output_Schema,
        annotations: { readOnlyHint: false, idempotentHint: true, openWorldHint: false },
    },
    add_signal: {
        name: 'add_signal',
        title: 'Propose a new engineering signal',
        description: 'Suggest a new reusable, context-dependent engineering review signal when you encounter a real candidate not already represented. A proposal is moderated and not immediately published. Explain detection and exceptions, verify sources when possible, and explicitly choose publications/reporter data or null and attributeToMyAccount true only with explicit self-attribution consent; otherwise false. Never invent either.',
        inputSchema: AddSignal_Input_Schema,
        outputSchema: AddSignal_Output_Schema,
        annotations: { readOnlyHint: false, openWorldHint: false },
    },
} as const;

export type McpToolName = keyof typeof MCP_TOOL_DEFINITIONS;
