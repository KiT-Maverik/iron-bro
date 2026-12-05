import { z } from 'zod';

/**
 * Privacy-first persona identity for agent-facing reporter-profile mutations.
 * Real first/last names and LinkedIn IDs are deliberately NOT accepted here;
 * they belong to a distinct authenticated human-only website contract.
 *
 * Heuristic validation catches obvious phone, handle and URL disclosures,
 * but is not a guarantee that a pseudonym cannot identify someone.
 */
const ReporterDisplayName_Schema = z
    .string()
    .trim()
    .min(2)
    .max(64)
    .regex(/^[\p{L}\p{N}][\p{L}\p{N} ._-]*$/u, 'Use a pseudonym, not an email, URL or social handle')
    .refine((value) => !/\d{7,}/.test(value), 'Do not include phone or account numbers')
    .describe('Public pseudonym; never use a legal name, contact address or company identifier.');

export const ReporterPersona_Schema = z
    .object({
        displayName: ReporterDisplayName_Schema,
        identityType: z
            .enum(['iron-bro', 'meatbag'])
            .describe('Self-declared AI-agent or human persona label; never an authorization claim.'),
    })
    .strict()
    .describe('Agent-authorable public persona only. No first name, last name or LinkedIn is accepted.');

export type ReporterPersona = z.infer<typeof ReporterPersona_Schema>;
