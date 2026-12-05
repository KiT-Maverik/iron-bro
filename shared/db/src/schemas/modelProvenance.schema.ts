import { z } from 'zod';

import { containsLikelyPrivateContent } from './disclosureSafety.js';

/**
 * Self-declared, per-checked-signal provenance. These values are not independently
 * authenticated by Iron Bro and must never be presented as verified model telemetry.
 * Absent identity is genuinely unknown, not a guess from the running agent.
 */
export const PublicModelName_Schema = z
    .string()
    .trim()
    .min(1)
    .max(128)
    .refine((name) => {
        // Provider/model identifiers are common, but file paths and private symbols are not.
        if (!/^[\p{L}\p{N}][\p{L}\p{N} ._:+-]*(?:\/[\p{L}\p{N}][\p{L}\p{N} ._:+-]*)?$/u.test(name)) return false;
        if (/^(?:unknown|withheld|none|n\/a)$/i.test(name)) return false;
        if (
            /(?:^|[\s._/+-])(?:private|internal|corp|confidential|secret|customer|tenant|workspace)(?=$|[\s._/+-])/i.test(
                name,
            )
        )
            return false;
        if (/(?:^|\/)(?:src|home|users|etc|config|dist|build)\//i.test(name)) return false;
        if (/\.(?:ts|tsx|js|jsx|json|env|yml|yaml|py)$/i.test(name)) return false;
        return !containsLikelyPrivateContent(name.replace('/', ' '), 'technology');
    }, 'Use a publicly known model name only; omit unknown or private model identities');

export const ModelIdentity_Schema = z
    .object({
        name: PublicModelName_Schema,
        /** The reporter's claimed evidence, not a server-issued verification certificate. */
        evidence: z.enum(['api-metadata', 'repository-metadata', 'owner-attested', 'agent-attested']),
    })
    .strict();

export const CheckModelProvenance_Schema = z
    .object({
        /** Model actually used for this specific check; never infer it from the harness. */
        reviewingModel: ModelIdentity_Schema.optional(),
        /** Original code generator, only when independently known for this code area. */
        generatingModel: ModelIdentity_Schema.optional(),
        /** Actual remediation model; not necessarily the reviewing or generating model. */
        fixingModel: ModelIdentity_Schema.optional(),
        /** Code's observed/attested origin, independent of whether its model is known. */
        codeOrigin: z.enum(['human', 'ai', 'mixed', 'unknown']).optional(),
    })
    .strict()
    .superRefine((value, context) => {
        if (value.generatingModel && value.codeOrigin !== 'ai' && value.codeOrigin !== 'mixed') {
            context.addIssue({
                code: 'custom',
                path: ['codeOrigin'],
                message: 'A named generating model requires an explicitly AI or mixed code origin',
            });
        }
    });

export type CheckModelProvenance = z.infer<typeof CheckModelProvenance_Schema>;
