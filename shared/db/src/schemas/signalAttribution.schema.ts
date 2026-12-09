import { z } from 'zod';
import { signalConstraints } from '../constants/signal.constraints.js';
import { PublicationInput_Schema } from './publication.schema.js';

/** Proposal source metadata, distinct from editorial published-signal slug references. */
export const SignalSupportingPublication_Schema = PublicationInput_Schema;

/** Human names, contact identifiers and LinkedIn IDs are no longer accepted. */
export const SignalReporter_Schema = z.null();

/**
 * Authoring contract: both properties MUST be supplied explicitly.
 * null = the author explicitly confirms no publication / no named reporter.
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
        reporter: SignalReporter_Schema,
    })
    .strict();

export type SignalSupportingPublication = z.infer<typeof SignalSupportingPublication_Schema>;
export type SignalReporter = z.infer<typeof SignalReporter_Schema>;
export type SignalAttribution = z.infer<typeof SignalAttribution_Schema>;
