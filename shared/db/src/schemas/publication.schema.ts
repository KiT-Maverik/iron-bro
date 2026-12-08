import { z } from 'zod';
import { safeDisplayNamePattern } from '../constants/signal.constraints.js';

export const PublicationSlug_Schema = z
    .string()
    .min(1)
    .max(160)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

const httpUrl = z
    .string()
    .trim()
    .url()
    .max(2048)
    .refine((url) => {
        if (!/^https?:\/\/[^/?#\s@]+([/?#][^\s]*)?$/i.test(url) || !URL.canParse(url)) return false;
        const parsed = new URL(url);
        return !parsed.username && !parsed.password;
    }, 'Source URL must be HTTP(S) without embedded credentials')
    .transform((url) => new URL(url).href);

export const SourceInput_Schema = z
    .object({
        type: z.enum(['book', 'article', 'repository']),
        title: z.string().trim().min(1).max(300).regex(safeDisplayNamePattern),
        url: httpUrl.nullable().optional(),
    })
    .strict()
    .refine((value) => value.type !== 'repository' || Boolean(value.url), {
        path: ['url'],
        message: 'A repository source must have a URL',
    });

/** Authoring slug is a file/seed key only; never a persisted source column. */
export const SourceSeed_Schema = SourceInput_Schema.safeExtend({ slug: PublicationSlug_Schema });
export const PublicationInput_Schema = SourceInput_Schema;
export const PublicationSeed_Schema = SourceSeed_Schema;
export type SourceInput = z.infer<typeof SourceInput_Schema>;
export type SourceSeed = z.infer<typeof SourceSeed_Schema>;
export type PublicationInput = SourceInput;
export type PublicationSeed = SourceSeed;
