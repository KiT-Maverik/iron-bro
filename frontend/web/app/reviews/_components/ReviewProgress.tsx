import type { WebReviewProgress } from '@iron-bro/contracts/api';
import { AssignmentInstructions } from './AssignmentInstructions';
import styles from '../reviews.module.css';

export function ReviewProgress({ progress }: { progress: WebReviewProgress }) {
    const isDistributed = progress.assignments.length > 0;
    const lastState = progress.status === 'completed'
        ? 'All frozen positions issued and all deliveries reported. Review completed.'
        : progress.status === 'cancelled'
            ? 'Review closed early. Unissued selections are not reported checks.'
            : progress.pending > 0
                ? 'Issued checks need reports before their assignment can advance.'
                : progress.notIssued > 0
                    ? 'Next batch available for the eligible assignment or sequential review.'
                    : 'Waiting for the final report to complete the review.';

    return (
        <section className={styles.panel} aria-labelledby="review-progress-title">
            <h2 id="review-progress-title">Frozen review progress</h2>
            <p className={styles.hint}>
                {isDistributed ? 'Independent assignments share one review.' : 'Sequential review.'}
                {' '}Assigned-but-unissued signals are never report debt. Counts come from owner-scoped server data.
            </p>
            {progress.total === 0 ? (
                <p className={styles.warning}>
                    This older review has no frozen-selection total. Delivery counts are available below, but
                    selection completion cannot be inferred.
                </p>
            ) : (
                <div className={styles.stats}>
                    {(
                        [
                            ['Frozen selection', progress.total],
                            ['Issued', progress.issued],
                            ['Reported', progress.reported],
                            ['Pending reports', progress.pending],
                            ['Not yet issued', progress.notIssued],
                        ] as const
                    ).map(([title, value]) => (
                        <div key={title}><strong>{value}</strong><span>{title}</span></div>
                    ))}
                </div>
            )}
            <p className={progress.status === 'cancelled' ? styles.warning : styles.hint}>
                <strong>{progress.status === 'completed' ? 'Completed' : progress.status === 'cancelled' ? 'Early closed' : 'In progress'}:</strong>{' '}
                {lastState}
            </p>
            <p className={styles.hint}>Batch size: {progress.batchSize} checks per delivery, not per agent&apos;s total share.</p>
            {isDistributed && (
                <>
                    <h3>Agent assignments ({progress.assignments.length})</h3>
                    <div className={styles.assignmentGrid}>
                        {progress.assignments.map((assignment) => (
                            <article className={styles.assignmentCard} key={assignment.agentAssignmentId}>
                                <h4>Agent {assignment.slot} · {assignment.status.replaceAll('_', ' ')}</h4>
                                <p className={styles.hint}>
                                    Assigned {assignment.assignedSignals} · Issued {assignment.issued} · Reported {assignment.reported}
                                    {' '}· Pending {assignment.pending} · Not issued {assignment.notIssued}
                                </p>
                                <p>{assignment.canIssueNext ? 'Next batch available' :
                                    assignment.pending > 0 ? 'Report issued checks first' :
                                    assignment.status === 'completed' ? 'Assignment complete' : 'No new batch available'}</p>
                                {progress.status === 'open' && assignment.status !== 'completed' && (
                                    <AssignmentInstructions
                                        reviewSessionId={progress.reviewSessionId}
                                        agentAssignmentId={assignment.agentAssignmentId}
                                    />
                                )}
                            </article>
                        ))}
                    </div>
                </>
            )}
        </section>
    );
}
