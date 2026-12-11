import { z } from 'zod';
import { signalConstraints } from '../constants/signal.constraints.js';
import { PublicationInput_Schema } from './publication.schema.js';

/** Proposal source metadata, distinct from editorial published-signal slug references. */
export const SignalSupportingPublication_Schema = PublicationInput_Schema;

/**
 * Authoring contract: the supporting-publication decision MUST be explicit.
 * null = the author confirms that no supporting publication is provided.
 * A non-empty array = specific supporting publications; an empty array is rejected
 * to prevent silently skipping the evidence decision.
 * A proposal or publication workflow must validate this contract before persistence.
 */
export const SignalAttribution_Schema = z
    .object({
        supportingPublications: z
            .array(SignalSupportingPublication_Schema)
            .min(signalConstraints.supportingPublications.minItems)
            .nullable(),
    })
    .strict();

export type SignalSupportingPublication = z.infer<typeof SignalSupportingPublication_Schema>;
export type SignalAttribution = z.infer<typeof SignalAttribution_Schema>;
