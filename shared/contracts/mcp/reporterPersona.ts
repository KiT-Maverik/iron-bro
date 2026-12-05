import { z } from 'zod';

/**
 * Heuristics catch obvious contact information, NOT arbitrary PII or names
 * copied from real people. Explicit user consent is still required.
 */
export const ReporterDisplayName_Schema = z.string().trim().min(2).max(64)
    .regex(/^[\p{L}\p{N}][\p{L}\p{N} ._-]*$/u, 'Use a pseudonym, not an email, URL or social handle')
    .refine((value) => !/\d{7,}/.test(value), 'Do not include phone or account numbers')
    .refine((value) => !/(?:https?|www|linkedin|github)\b/i.test(value), 'Do not include links or account identifiers')
    .refine((value) => !/\d[\s.()-]*\d[\s.()-]*\d[\s.()-]*\d[\s.()-]*\d[\s.()-]*\d[\s.()-]*\d/.test(value),
        'Do not include phone-like identifiers')
    .describe('Public pseudonym. Avoid legal names, employer details and contact information.');

export const ReporterPersona_Schema = z.object({
    displayName: ReporterDisplayName_Schema,
    identityType: z.enum(['iron-bro', 'meatbag'])
        .describe('Self-declared agent or human role label; no authorization, verification or reputation status.'),
}).strict().describe('Agent-visible self-declared public pseudonym and role, without personal identifiers.');
export type ReporterPersona = z.infer<typeof ReporterPersona_Schema>;
