import { z } from 'zod';

import {
    supportingPublicationConstraints,
    signalReporterConstraints,
    signalConstraints,
} from '../constants/signal.constraints.js';

/** Supporting references are citations, not proof that the source endorses the signal. */
export const SignalSupportingPublication_Schema = z
    .object({
        title: z
            .string()
            .trim()
            .min(supportingPublicationConstraints.title.minLength)
            .max(supportingPublicationConstraints.title.maxLength),
        link: z
            .string()
            .trim()
            .url()
            .refine(
                (value) => URL.canParse(value) && ['http:', 'https:'].includes(new URL(value).protocol),
                'Supporting publication must have an HTTP(S) URL',
            ),
    })
    .strict();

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
            .max(signalReporterConstraints.firstName.maxLength),
        lastName: z
            .string()
            .trim()
            .min(signalReporterConstraints.lastName.minLength)
            .max(signalReporterConstraints.lastName.maxLength),
        linkedinUrl: z
            .string()
            .trim()
            .url()
            .refine((value) => {
                if (!URL.canParse(value)) return false;
                const parsed = new URL(value);
                return (
                    parsed.protocol === 'https:' &&
                    (parsed.hostname === 'linkedin.com' || parsed.hostname === 'www.linkedin.com') &&
                    /^\/(?:in|pub)\/[^/]+/.test(parsed.pathname)
                );
            }, 'Reporter LinkedIn URL must be an HTTPS personal profile link'),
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
