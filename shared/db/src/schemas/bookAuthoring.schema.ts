import { z } from 'zod';
import { Book_Insert_Schema } from './generated/book.schema.js';

const bookUrl = z
    .string()
    .trim()
    .url()
    .refine(
        (url) =>
            /^https?:\/\/[^/?#\s@]+([/?#][^\s]*)?$/i.test(url) &&
            URL.canParse(url) &&
            ['http:', 'https:'].includes(new URL(url).protocol),
        'Use an HTTP(S) URL',
    );

/** Minimal citation authoring: UUIDs are database-owned; no book metadata is accepted. */
export const BookAuthoring_Schema = Book_Insert_Schema.omit({ id: true })
    .safeExtend({
        title: z.string().trim().min(1).max(300),
        url: bookUrl,
        signalSetId: z.uuid(),
    })
    .strict();

export type BookAuthoring = z.infer<typeof BookAuthoring_Schema>;
