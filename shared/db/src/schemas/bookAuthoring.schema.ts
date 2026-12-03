import { z } from 'zod';
import { Book_Insert_Schema } from './generated/book.schema.js';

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
export const BookAuthoring_Schema = Book_Insert_Schema.omit({ id: true, createdAt: true, updatedAt: true })
    .safeExtend({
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
        signalSetId: z.uuid(),
    })
    .strict();

export type BookAuthoring = z.infer<typeof BookAuthoring_Schema>;
