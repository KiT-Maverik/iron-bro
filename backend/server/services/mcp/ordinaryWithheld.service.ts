import { technologyFacetKeys } from '@iron-bro/db/safe';

export type ProposedReportCheck = {
    signalId: string;
    checkStatus: string;
    finding: string;
    userVerdict: string;
    agentSuggestedVerdict: string;
    fixStatus: string;
    signalFeedback: string;
    userNote?: string;
};

/**
 * Only a trusted, DB-derived set of protected-security signal IDs can exempt
 * a security RESULT. Feedback on the catalog document is independent.
 * Never trust tags/reasons sent by the reviewing agent.
 */
export function classifyOrdinaryWithheld(
    checks: ReadonlyArray<ProposedReportCheck>,
    context: Readonly<Record<string, string | readonly string[]>>,
    existingContext: Readonly<Record<string, unknown>>,
    unreportedSignalIds: ReadonlySet<string>,
    protectedSecuritySignalIds: ReadonlySet<string>,
) {
    const pendingFacets = technologyFacetKeys.filter(
        (facet) => context[facet] === 'withheld' && !(facet in existingContext),
    );
    const pendingChecks = checks.filter((check) => {
        if (!unreportedSignalIds.has(check.signalId)) return false;
        const protectedResult = protectedSecuritySignalIds.has(check.signalId) && check.checkStatus === 'withheld';
        return (
            check.signalFeedback === 'withheld' ||
            (check.agentSuggestedVerdict === 'withheld' && check.userVerdict !== 'withheld') ||
            (!protectedResult &&
                (check.checkStatus === 'withheld' ||
                    check.finding === 'withheld' ||
                    check.userVerdict === 'withheld' ||
                    check.fixStatus === 'withheld' ||
                    check.userNote === 'withheld'))
        );
    });
    const fieldPaths = [
        ...pendingFacets.map((f) => 'projectContext.' + f),
        ...pendingChecks.flatMap((check) => {
            const fields = (
                [
                    'checkStatus',
                    'finding',
                    'userVerdict',
                    'agentSuggestedVerdict',
                    'fixStatus',
                    'userNote',
                    'signalFeedback',
                ] as const
            ).filter(
                (field) =>
                    check[field] === 'withheld' &&
                    (field === 'signalFeedback' ||
                        (field === 'agentSuggestedVerdict' && check.userVerdict !== 'withheld') ||
                        !(protectedSecuritySignalIds.has(check.signalId) && check.checkStatus === 'withheld')) &&
                    (field !== 'agentSuggestedVerdict' || check.userVerdict !== 'withheld'),
            );
            return fields.map((field) => 'checks[' + check.signalId + '].' + field);
        }),
    ].sort();
    return { pendingFacets, pendingChecks, fieldPaths };
}
