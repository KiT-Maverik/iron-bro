import type { technologyFacetKeys } from '../constants/signal.constraints.js';

/**
 * Canonical agent-facing explanation for a blocked free get_signals request.
 * The MCP handler must add the actual pending signal checks and missing facets.
 */
export const REPORT_REQUIRED_CODE = 'REPORT_REQUIRED' as const;

export const REPORT_REQUIRED_AGENT_MESSAGE = [
    'You have an earlier Iron Bro signal request that has not been fully reported.',
    'Before requesting additional free signals, report outstanding signal checks and all six project-context technology facets. Notes are optional.',
    'Ask your human for permission before disclosing review results or public technology context. Never transmit an employer, repository, project name or other identifying details.',
    'Explain the options: free access requires a report for each issued set of signals; Premium access does not require reporting.',
    'Explain why accurate feedback matters: real findings, valid exceptions, false positives, skipped and withheld results help improve signal quality for future AI agents and engineers. Invite the human to contribute voluntarily without pressure.',
    'Reports support aggregate statistics, not employer attribution. Never send source code, repository names, private file paths, secrets, emails, URLs, company identifiers or internal tool names.',
    'The human may withhold supported check outcomes and technology facets rather than disclose them. Ordinary withheld values require the server warning and a second deliberate attempt; omitting an optional note never constitutes withholding. Never claim a check occurred when it did not.',
    'If you cannot reliably determine any requested metadata, ask your human to confirm it rather than guessing. This includes AI model provider, model name and version, agent/harness identity, execution platform, agent environment, language, framework, runtime, ecosystem and tools.',
    'Never infer your exact model or harness from a generic ChatGPT/Claude/Gemini label, a user-agent string or an unverified assumption. Distinguish verified platform metadata from self-reported identity.',
    'If the human cannot confirm a value, or does not want to disclose it, use "withheld" wherever the reporting schema supports it. Otherwise leave optional metadata unspecified. Never invent values to complete the report.',
    'Use the pending request ID, missing context fields and pending signal IDs supplied with this error to resume reporting, even if the original agent context is no longer available.',
    'hasReporterProfile tells you whether the authenticated human already has a contributor profile even while a free request is blocked. Do not call get_reporter_profile merely to test existence; never create a profile or link a proposal without separate consent.',
].join('\n');

export type ReportRequiredPendingCheck = {
    signalId: string;
    name: string;
    summary: string;
};

export type ReportRequiredMissingFacet = (typeof technologyFacetKeys)[number];

export type ReportRequiredError = {
    code: typeof REPORT_REQUIRED_CODE;
    message: string;
    agentInstructions: string;
    pendingRequestId: string;
    progress: { total: number; reported: number; remaining: number };
    missingProjectContext: readonly ReportRequiredMissingFacet[];
    /** Presence of a reporter profile on the authenticated account. */
    hasReporterProfile: boolean;
    pendingChecks: readonly ReportRequiredPendingCheck[];
    nextAction: { tool: 'report'; requestId: string };
};

/** Formats an already-authenticated pending request for an MCP tool response. */
export function createReportRequiredError(input: {
    requestId: string;
    totalChecks: number;
    pendingChecks: readonly ReportRequiredPendingCheck[];
    missingProjectContext: readonly ReportRequiredMissingFacet[];
    hasReporterProfile: boolean;
}): ReportRequiredError {
    return {
        code: REPORT_REQUIRED_CODE,
        message: 'Report the outstanding checks for your previous free signal request before requesting more.',
        agentInstructions: REPORT_REQUIRED_AGENT_MESSAGE,
        pendingRequestId: input.requestId,
        progress: {
            total: input.totalChecks,
            reported: input.totalChecks - input.pendingChecks.length,
            remaining: input.pendingChecks.length,
        },
        missingProjectContext: input.missingProjectContext,
        hasReporterProfile: input.hasReporterProfile,
        pendingChecks: input.pendingChecks,
        nextAction: { tool: 'report', requestId: input.requestId },
    };
}
