import { z } from 'zod';

/**
 * JSON-schema-compatible MCP persona shape. It must not contain custom Zod
 * refinements, since MCP tooling exposes this schema via JSON Schema.
 * These patterns reject obvious contact information, not arbitrary real names.
 */
export const ReporterDisplayName_Schema = z
    .string()
    .trim()
    .min(2)
    .max(64)
    .regex(
        /^(?!.*\d{7,})(?!.*(?:https?|www|linkedin|github)\b)[\p{L}\p{N}][\p{L}\p{N} ._-]*$/u,
        'Use a pseudonym, not an email, URL, handle, phone or account number',
    )
    .describe('Public pseudonym. Avoid real names, employer details and contact information.');

export const ReporterPersona_Schema = z
    .object({
        displayName: ReporterDisplayName_Schema,
        identityType: z
            .enum(['iron-bro', 'meatbag'])
            .describe('Self-declared agent or human role label; no authorization, verification or reputation status.'),
    })
    .strict()
    .describe('Agent-visible self-declared public pseudonym and role, without personal identifiers.');

/**
 * Server-only extra heuristics (not exposed in MCP JSON Schema).
 * Automated PII screening is limited: do not treat acceptance as anonymity.
 */
export const ReporterPersona_Validation_Schema = ReporterPersona_Schema.safeExtend({
    displayName: ReporterDisplayName_Schema.refine(
        (value) => !/\d[\s.()-]*\d[\s.()-]*\d[\s.()-]*\d[\s.()-]*\d[\s.()-]*\d[\s.()-]*\d/.test(value),
        'Do not include phone-like identifiers',
    ),
});

export type ReporterPersona = z.infer<typeof ReporterPersona_Schema>;
