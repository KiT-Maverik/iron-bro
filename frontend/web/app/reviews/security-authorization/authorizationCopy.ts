/** Owner-reviewed copy for unapproved safeguards. Keep SEC's statutory-like
 * exemption distinct from opt-in categories and from ordinary withholding. */
export type SafeguardedSignal = {
    signalId: string;
    name: string;
    category: string;
};

export function buildSafeguardWithholdPrompt(requestId: string, signals: readonly SafeguardedSignal[]): string {
    const secIds = signals.filter((signal) => signal.category === 'SEC').map((signal) => signal.signalId);
    const ordinaryIds = signals.filter((signal) => signal.category !== 'SEC').map((signal) => signal.signalId);
    return [
        'The human owner has NOT authorized submitting these safeguarded findings for issuance ' + requestId + '.',
        ...(secIds.length
            ? [
                  'SEC signal IDs: ' + secIds.join(', '),
                  'For these SEC results only, the owner may decline disclosure: set checkStatus, finding,',
                  "userVerdict and fixStatus all to 'withheld'; set signalFeedback to 'not-evaluated'.",
                  'Omit result notes. This SEC-only result withholding is exempt from the ordinary restriction.',
              ]
            : []),
        ...(ordinaryIds.length
            ? [
                  'Other safeguarded signal IDs: ' + ordinaryIds.join(', '),
                  'Their result withholding is NOT exempt from ordinary withholding rules.',
                  'Before submitting any non-SEC withheld result, explain that the first request produces',
                  'WITHHELD_WARNING and a deliberate follow-up can impose a 24-hour restriction.',
                  'Do not submit these withheld outcomes or retry a warning without explicit owner consent.',
                  'If the owner does not consent to that consequence, leave those checks pending.',
              ]
            : []),
        'Never send protected findings, source code, secrets, proprietary paths or private notes.',
        'Technology-context withholding and signalFeedback withholding always follow ordinary rules.',
        'No grant or permission to bypass any safeguard is provided by this prompt.',
    ].join(String.fromCharCode(10));
}
