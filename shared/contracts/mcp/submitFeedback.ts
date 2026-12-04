import { z } from 'zod';
import { platformFeedbackConstraints } from '@iron-bro/db/safe';

/**
 * Private feedback about the Iron Bro product, not reviews of the user's repository
 * or suggestions for new reusable catalog signals.
 */
export const SubmitFeedback_Input_Schema = z
    .object({
        type: z
            .enum(platformFeedbackConstraints.type.enum)
            .describe(
                'bug: reproducible Iron Bro malfunction; problem: existing service, docs or UX issue; feature_request: actionable improvement.',
            ),
        message: z
            .string()
            .trim()
            .min(platformFeedbackConstraints.message.minLength)
            .max(platformFeedbackConstraints.message.maxLength)
            .regex(/^[^\x00-\x08\x0B\x0C\x0E-\x1F\x7F]*$/)
            .describe(
                'Describe the Iron Bro issue and expected behavior in 20–5000 plain-text characters. No source code, secrets, private paths, logs or identifying project data. The server stores this as untrusted text.',
            ),
        idempotencyKey: z
            .uuid()
            .describe(
                'Fresh UUID for each intentional feedback submission; reuse the same key AND identical type/message on a transport retry. Never use a key for different feedback.',
            ),
    })
    .strict()
    .describe('Submit private Iron Bro platform feedback; available without a review session on Free or Premium.');

export const SubmitFeedback_Output_Schema = z
    .object({
        feedbackId: z.uuid().describe('Server-assigned UUID of the accepted feedback record.'),
        status: z
            .literal('accepted')
            .describe('Feedback was received or an existing duplicate was found; this is not a resolution status.'),
        deduplicated: z
            .boolean()
            .describe('True when an idempotent retry or identical feedback in the last 24 hours was already accepted.'),
    })
    .strict()
    .describe('Private acknowledgment of Iron Bro platform feedback.');

export type SubmitFeedback_Input = z.input<typeof SubmitFeedback_Input_Schema>;
export type SubmitFeedback_Output = z.output<typeof SubmitFeedback_Output_Schema>;
