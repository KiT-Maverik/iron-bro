import { z } from 'zod';
import { safeDisplayNamePattern } from '../constants/signal.constraints.js';
export const PublicationSlug_Schema = z
    .string()
    .min(1)
    .max(160)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const cleanText = (max: number) => z.string().trim().min(1).max(max).regex(safeDisplayNamePattern);
const httpUrl = z
    .string()
    .trim()
    .url()
    .max(2048)
    .refine((value) => {
        if (!URL.canParse(value)) return false;
        const parsed = new URL(value);
        return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && !parsed.username && !parsed.password;
    }, 'Publication URL must be HTTP(S) and must not contain credentials');
/** Full metadata for proposal submission; published-signal seeds reference slugs. */
export const PublicationInput_Schema = z
    .object({
        type: z.enum(['book', 'article']),
        title: cleanText(300),
        url: httpUrl.nullable().optional(),
        year: z.number().int().min(1).max(9999).nullable().optional(),
        publisher: cleanText(300).nullable().optional(),
        authors: z.array(cleanText(200)).max(30).nullable().optional(),
    })
    .strict();
export const PublicationSeed_Schema = PublicationInput_Schema.safeExtend({ slug: PublicationSlug_Schema });
export type PublicationInput = z.infer<typeof PublicationInput_Schema>;
export type PublicationSeed = z.infer<typeof PublicationSeed_Schema>;
