import { z } from 'zod';
import { signalBookRelationships } from '../constants/book.constraints.js';
import { Book_Insert_Schema } from './generated/book.schema.js';
import { SignalBook_Insert_Schema } from './generated/signalBook.schema.js';

const optionalWebUrl = z
    .string()
    .trim()
    .url()
    .refine((url) => {
        const protocol = new URL(url).protocol;
        return protocol === 'https:' || protocol === 'http:';
    }, 'Use an HTTP(S) URL')
    .nullable()
    .optional();

/** Editorial validation for a book, before inserting into the catalog. */
export const BookAuthoring_Schema = Book_Insert_Schema.safeExtend({
    slug: z
        .string()
        .trim()
        .min(1)
        .max(160)
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    title: z.string().trim().min(1).max(300),
    subtitle: z.string().trim().min(1).max(300).nullable().optional(),
    description: z.string().trim().min(1).max(8000),
    authors: z.array(z.string().trim().min(1).max(200)).min(1),
    authorDescription: z.string().trim().min(1).max(6000).nullable().optional(),
    coverUrl: optionalWebUrl,
    url: optionalWebUrl,
    isbn: z.string().trim().min(1).max(32).nullable().optional(),
    publicationYear: z.number().int().min(1).max(9999).nullable().optional(),
    signalSetId: z.string().trim().min(1).max(128),
});

/** A book citation must explicitly distinguish derivation from supporting evidence. */
export const SignalBookAuthoring_Schema = SignalBook_Insert_Schema.safeExtend({
    relationship: z.enum(signalBookRelationships),
    signalId: z.string().trim().min(1).max(128),
});

export type BookAuthoring = z.infer<typeof BookAuthoring_Schema>;
export type SignalBookAuthoring = z.infer<typeof SignalBookAuthoring_Schema>;
