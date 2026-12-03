import { z } from 'zod';

/** Public book presentation contracts, with no persistence metadata or raw signal IDs. */
export const BookSummary_Schema = z
    .object({
        id: z.uuid(),
        slug: z.string().min(1),
        title: z.string().min(1),
        authors: z.array(z.string().min(1)).min(1),
        coverUrl: z.url().nullable(),
        publicationYear: z.number().int().nullable(),
        signalSetId: z.string().min(1),
    })
    .strict();

export const BookDetail_Schema = BookSummary_Schema.safeExtend({
    subtitle: z.string().nullable(),
    description: z.string().min(1),
    authorDescription: z.string().nullable(),
    url: z.url().nullable(),
    isbn: z.string().nullable(),
});

export const ListBooks_Output_Schema = z.object({ books: z.array(BookSummary_Schema) }).strict();
export const GetBook_Input_Schema = z
    .object({
        slug: z
            .string()
            .min(1)
            .max(160)
            .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    })
    .strict();
export const GetBook_Output_Schema = BookDetail_Schema;

export type BookSummary = z.infer<typeof BookSummary_Schema>;
export type BookDetail = z.infer<typeof BookDetail_Schema>;
export type ListBooks_Output = z.infer<typeof ListBooks_Output_Schema>;
export type GetBook_Input = z.infer<typeof GetBook_Input_Schema>;
export type GetBook_Output = z.infer<typeof GetBook_Output_Schema>;
