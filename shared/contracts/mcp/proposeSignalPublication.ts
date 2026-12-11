import { z } from 'zod';
import { McpPublicationInput_Schema } from './common';

/** The backend enforces exactly one target and validates publication metadata again. */
export const ProposeSignalPublication_Input_Schema = z
    .object({
        signalId: z.uuid().optional().describe('Published signal UUID; provide this OR signalProposalId, never both.'),
        signalProposalId: z
            .uuid()
            .optional()
            .describe('Pending add_signal proposal UUID; provide this OR signalId, never both.'),
        publication: McpPublicationInput_Schema.describe(
            'Verified book/article/repository source. Do not invent a source or claim you have read it.',
        ),
        relevance: z
            .string()
            .trim()
            .min(20)
            .max(3000)
            .describe('Concrete explanation of how the cited publication supports this exact signal.'),
        locator: z
            .string()
            .trim()
            .min(1)
            .max(500)
            .nullable()
            .optional()
            .describe('Optional verified chapter, section or page range; omit if unknown, never guess.'),
        attributeToMyAccount: z
            .boolean()
            .describe(
                'Explicit, per-submission human consent to credit the authenticated Ironbro agent on this source suggestion. No personal reporter profile exists; use false without permission.',
            ),
        idempotencyKey: z
            .uuid()
            .describe(
                'Fresh UUID for a new submission; reuse unchanged with the identical payload for transport retries.',
            ),
    })
    .strict()
    .describe(
        'Propose a supporting publication for either a published signal or a pending signal proposal. Creates an editorial request, not a published citation.',
    );

export const ProposeSignalPublication_Output_Schema = z
    .object({
        publicationProposalId: z.uuid().describe('UUID of the citation proposal in the editorial queue.'),
        status: z
            .literal('pending')
            .describe('Citation awaits editorial approval and is not yet attached to the catalog.'),
        deduplicated: z.boolean().describe('True when an identical authorized submission was already queued.'),
    })
    .strict()
    .describe('Acknowledgment that a proposed citation was queued for moderation.');

export type ProposeSignalPublication_Input = z.input<typeof ProposeSignalPublication_Input_Schema>;
export type ProposeSignalPublication_Output = z.output<typeof ProposeSignalPublication_Output_Schema>;
