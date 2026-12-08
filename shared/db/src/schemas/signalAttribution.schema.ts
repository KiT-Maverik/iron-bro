import { z } from 'zod';
import { signalReporterConstraints, signalConstraints } from '../constants/signal.constraints.js';
import { PublicationInput_Schema } from './publication.schema.js';

/** Proposal source metadata, distinct from editorial published-signal slug references. */
export const SignalSupportingPublication_Schema = PublicationInput_Schema;

/**
 * Reporter is an optional, self-reported discoverer of a catalog signal.
 * The supplied LinkedIn URL is not an identity-verification mechanism.
 */
export const SignalReporter_Schema = z
    .object({
        firstName: z
            .string()
            .trim()
            .min(signalReporterConstraints.firstName.minLength)
            .max(signalReporterConstraints.firstName.maxLength)
            .regex(signalReporterConstraints.firstName.regex),
        lastName: z
            .string()
            .trim()
            .min(signalReporterConstraints.lastName.minLength)
            .max(signalReporterConstraints.lastName.maxLength)
            .regex(signalReporterConstraints.lastName.regex),
        linkedinId: z
            .string()
            .trim()
            .min(signalReporterConstraints.linkedinId.minLength)
            .max(signalReporterConstraints.linkedinId.maxLength)
            .regex(signalReporterConstraints.linkedinId.regex, 'Use the LinkedIn /in/ profile identifier, not a URL'),
    })
    .strict();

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
        reporter: SignalReporter_Schema.nullable(),
    })
    .strict();

export type SignalSupportingPublication = z.infer<typeof SignalSupportingPublication_Schema>;
export type SignalReporter = z.infer<typeof SignalReporter_Schema>;
export type SignalAttribution = z.infer<typeof SignalAttribution_Schema>;
