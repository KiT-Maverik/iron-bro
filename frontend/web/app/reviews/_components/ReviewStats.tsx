import type { ReviewStatsViewModel } from '../_lib/types';
import { ratio } from '../_lib/types';
import styles from '../reviews.module.css';

export function ReviewStats({ review }: { review: ReviewStatsViewModel }) {
    return (
        <>
            <div className={styles.stats}>
                <div>
                    <strong>{review.score === null ? 'N/A' : `${review.score}%`}</strong>
                    <span>Observed pass rate</span>
                </div>
                <div>
                    <strong>{ratio(review.coverage)}</strong>
                    <span>Checked coverage</span>
                </div>
                <div>
                    <strong>{ratio(review.disclosureCompletion)}</strong>
                    <span>Disclosure completion</span>
                </div>
            </div>
            <div className={styles.panel}>
                <h2>Detailed check outcomes</h2>
                <table className={styles.table}>
                    <caption className={styles.hint}>Totals include repeat issues in separate deliveries.</caption>
                    <tbody>
                        {(
                            [
                                ['Issued deliveries', review.issuedDeliveries],
                                ['Issued checks', review.issuedChecks],
                                ['Distinct signals', review.uniqueSignals],
                                ['Actually checked', review.checked],
                                ['Pending', review.pending],
                                ['Skipped', review.skipped],
                                ['Withheld by owner', review.withheld],
                                ['No issue found', review.notFound],
                                ['Agent-suspected findings', review.suspected],
                                ['Accepted findings', review.acceptedFindings],
                                ['Not applicable', review.notApplicable],
                            ] as const
                        ).map(([label, value]) => (
                            <tr key={label}>
                                <th scope="row">{label}</th>
                                <td>{value}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <p className={styles.hint}>
                Score policy <code>{review.scoreVersion}</code>: actual inspected no-issue checks (
                {review.scoreNumerator}) divided by inspected no-issue plus suspected checks ({review.scoreDenominator}
                ), excluding inapplicable checks. Pending, skipped and withheld checks never count as passing. Human
                confirmation is distinct from an agent&apos;s suspicion. Scope and CI thresholds remain your
                responsibility.
            </p>
        </>
    );
}
