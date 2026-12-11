/**
 * Opt-in caller-owned Iron Bro CI gate.
 * No prescribed repository-wide quality threshold: the caller chooses policy.
 * Secrets never appear in logs, command arguments or exception messages.
 */
import { pathToFileURL } from 'node:url';

const isObject = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);

export function evaluateReviewResults(payload, policy = {}) {
    if (!isObject(payload) || !isObject(payload.review)) return { ok: false, reason: 'Invalid review result payload' };
    if (!['incomplete', 'completed_no_score', 'completed_scored'].includes(payload.state))
        return { ok: false, reason: 'Unrecognized review lifecycle state' };
    if (payload.review.scoreVersion !== 'observed-v1') return { ok: false, reason: 'Unsupported score version' };
    if (payload.state === 'incomplete' || payload.review.status !== 'completed')
        return { ok: false, reason: 'Review is not completed' };
    const { score, coverage, issuedChecks, pending, withheld, skipped } = payload.review;
    if (
        !Number.isInteger(issuedChecks) ||
        issuedChecks < 0 ||
        ![pending, withheld, skipped].every((n) => Number.isInteger(n) && n >= 0)
    )
        return { ok: false, reason: 'Invalid disclosure counters' };
    if (score !== null && (!Number.isFinite(score) || score < 0 || score > 100))
        return { ok: false, reason: 'Invalid observed score' };
    if (coverage !== null && (!Number.isFinite(coverage) || coverage < 0 || coverage > 1))
        return { ok: false, reason: 'Invalid coverage' };
    if (score === null && !policy.allowUnscored)
        return { ok: false, reason: 'No eligible inspected findings: score is null' };
    if (policy.minScore != null && (score === null || score < policy.minScore))
        return { ok: false, reason: 'Observed score below caller threshold' };
    if (policy.minCoverage != null && (coverage === null || coverage < policy.minCoverage))
        return { ok: false, reason: 'Inspected coverage below caller threshold' };
    if (policy.requireNoPending && pending > 0) return { ok: false, reason: 'Review contains pending checks' };
    if (policy.requireNoWithheld && withheld > 0) return { ok: false, reason: 'Review contains withheld checks' };
    return { ok: true, reason: 'Caller-defined review policy satisfied' };
}

const required = (value, name) => {
    if (!value) throw new Error(`Missing ${name}`);
    return value;
};
const optionalNumber = (value, name, min, max) => {
    if (value === undefined) return undefined;
    const n = Number(value);
    if (!Number.isFinite(n) || n < min || n > max) throw new Error(`Invalid ${name}`);
    return n;
};
export async function runReviewGate(env = process.env, fetcher = fetch) {
    const origin = new URL(required(env.IRON_BRO_REVIEW_API_URL, 'IRON_BRO_REVIEW_API_URL'));
    if (origin.protocol !== 'https:') throw new Error('Review CI API must use HTTPS');
    const id = required(env.IRON_BRO_REVIEW_ID, 'IRON_BRO_REVIEW_ID');
    if (!/^[a-f0-9-]{36}$/i.test(id)) throw new Error('Review UUID is malformed');
    const token = required(env.IRON_BRO_CI_TOKEN, 'IRON_BRO_CI_TOKEN');
    if (!/^ibci_[a-f0-9]{64}$/.test(token)) throw new Error('Review CI token is malformed');
    const policy = {
        minScore: optionalNumber(env.IRON_BRO_MIN_OBSERVED_SCORE, 'IRON_BRO_MIN_OBSERVED_SCORE', 0, 100),
        minCoverage: optionalNumber(env.IRON_BRO_MIN_CHECKED_COVERAGE, 'IRON_BRO_MIN_CHECKED_COVERAGE', 0, 1),
        allowUnscored: env.IRON_BRO_ALLOW_UNSCORED === 'true',
        requireNoPending: env.IRON_BRO_REQUIRE_NO_PENDING === 'true',
        requireNoWithheld: env.IRON_BRO_REQUIRE_NO_WITHHELD === 'true',
    };
    const url = new URL(`/api/reviews/${id}/results`, origin);
    const response = await fetcher(url, {
        headers: { authorization: `Bearer ${token}`, accept: 'application/json' },
        redirect: 'error',
        signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`Review results API returned HTTP ${response.status}`);
    const evaluation = evaluateReviewResults(await response.json(), policy);
    return evaluation;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    runReviewGate()
        .then((result) => {
            // No token, private metadata or notes are ever logged.
            console.log(result.reason);
            process.exitCode = result.ok ? 0 : 1;
        })
        .catch((error) => {
            console.error(error instanceof Error ? error.message : 'Review CI gate failed');
            process.exitCode = 1;
        });
}
