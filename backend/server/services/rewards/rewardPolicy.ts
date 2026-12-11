export type CompletionForEligibility = {
    status: 'pending' | 'approved' | 'rejected';
    submittedAt: Date;
    reviewedAt: Date | null;
};
export type Eligibility = {
    visible: boolean;
    available: boolean;
    pending: boolean;
    reason: 'pending' | 'completed' | 'cooldown' | null;
};
/**
 * Inputs are ordered newest first. Pending submissions remain visible so the
 * owner can see verification status; approved one-time and cooling-down tasks
 * disappear from the public task list.
 */
export function rewardTaskEligibility(
    cooldownSeconds: number | null,
    history: readonly CompletionForEligibility[],
    now: Date,
): Eligibility {
    const pending = history.some((item) => item.status === 'pending');
    if (pending) return { visible: true, available: false, pending: true, reason: 'pending' };
    const approved = history.find((item) => item.status === 'approved');
    if (!approved) return { visible: true, available: true, pending: false, reason: null };
    if (cooldownSeconds === null)
        return { visible: false, available: false, pending: false, reason: 'completed' };
    const approvalTime = approved.reviewedAt ?? approved.submittedAt;
    if (now.getTime() < approvalTime.getTime() + cooldownSeconds * 1000)
        return { visible: false, available: false, pending: false, reason: 'cooldown' };
    return { visible: true, available: true, pending: false, reason: null };
}
