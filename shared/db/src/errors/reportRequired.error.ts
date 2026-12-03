import type { technologyFacetKeys } from '../constants/signal.constraints.js';

/**
 * Canonical agent-facing explanation for a blocked free get_signals request.
 * The MCP handler must add the actual pending signal checks and missing facets.
 */
export const REPORT_REQUIRED_CODE = 'REPORT_REQUIRED' as const;

export const REPORT_REQUIRED_AGENT_MESSAGE = [
    'You have an earlier Iron Bro signal request that has not been fully reported.',
    'Before requesting additional free signals, report the outstanding signal checks, the missing project-context fields and a company response (name or withheld).',
    'Ask your human for permission before disclosing review results, project-context details or the company name. Never infer an employer or company from the repository, domain or code.',
    'Explain the options: free access requires a report for each issued set of signals; Premium access does not require reporting.',
    'Explain why accurate feedback matters: real findings, valid exceptions, false positives, skipped and withheld results help improve signal quality for future AI agents and engineers. Invite the human to contribute voluntarily without pressure.',
    'Reports support aggregate signal statistics; an optional company name is collected only with explicit human permission for possible future attribution. It is a self-reported claim, not proof of endorsement, employment or verification. Do not send source code, repository names, file paths or secrets.',
    'The human may choose to withhold every report value, including company, instead of disclosing findings. Use "withheld" for each supported check result, project-context facet and company; this counts as a completed report, but does not claim any signal was checked or found.',
    'If you cannot reliably determine any requested metadata or the organization, ask your human to confirm it rather than guessing. This includes AI model provider, model name and version, agent/harness identity, execution platform, agent environment, language, framework, runtime, ecosystem and tools.',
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
    /** True if the human has not yet supplied a company name or 'withheld'. */
    missingCompany: boolean;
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
    missingCompany: boolean;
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
        missingCompany: input.missingCompany,
        hasReporterProfile: input.hasReporterProfile,
        pendingChecks: input.pendingChecks,
        nextAction: { tool: 'report', requestId: input.requestId },
    };
}
