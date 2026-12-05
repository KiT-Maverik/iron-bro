import { z } from 'zod';
import { Signal_Insert_Schema } from './generated/signal.schema.js';
import { SignalProposal_Insert_Schema } from './generated/signalProposal.schema.js';
import { SignalAttribution_Schema } from './signalAttribution.schema.js';
import { PublicationSlug_Schema } from './publication.schema.js';

/**
 * Use these strict authoring/creation contracts at signal submission and
 * publication boundaries, NOT the raw generated DB insert schemas.
 *
 * Both attribution decisions are required in the input (either data or null).
 * Trusted published signals reference publication slugs; proposals supply source metadata.
 */
/** A cross-cutting area describes an area-independent signal, never an extra tag. */
const validAreas = (value: { areas: string[] }) =>
    value.areas.length > 0 &&
    new Set(value.areas).size === value.areas.length &&
    (!value.areas.includes('cross-cutting') || value.areas.length === 1);

export const SignalAuthoring_Schema = Signal_Insert_Schema.omit({
    id: true,
    index: true,
    createdAt: true,
    updatedAt: true,
    reporterUserId: true,
    // Derived analytics belong exclusively to reported outcomes, never editorial seeds.
    weight: true,
    rating: true,
    performanceScore: true,
})
    .safeExtend({
        ...SignalAttribution_Schema.shape,
        supportingPublications: z.array(PublicationSlug_Schema).min(1).nullable(),
        slug: z
            .string()
            .min(1)
            .max(160)
            .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    })
    .strict()
    .refine(validAreas, { path: ['areas'], message: 'Areas must be unique; cross-cutting must be used alone' });

export const SignalProposalAuthoring_Schema = SignalProposal_Insert_Schema.safeExtend(SignalAttribution_Schema.shape);
