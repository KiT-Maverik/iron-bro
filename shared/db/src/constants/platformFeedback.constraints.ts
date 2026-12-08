/** Platform feedback is private and independent of review deliveries. */
export const platformFeedbackConstraints = {
    type: { enum: ['bug', 'problem', 'feature_request'] },
    status: { enum: ['new', 'in_review', 'resolved', 'dismissed'] },
    message: { minLength: 20, maxLength: 5000 },
    rateLimit: { maxPerHour: 5 },
} as const;
