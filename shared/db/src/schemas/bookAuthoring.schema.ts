import { z } from 'zod';
import { signalBookRelationships } from '../constants/book.constraints.js';
import { Book_Insert_Schema } from './generated/book.schema.js';
import { SignalBook_Insert_Schema } from './generated/signalBook.schema.js';

const bookUrl = z
    .string()
    .trim()
    .url()
    .refine((url) => URL.canParse(url) && ['http:', 'https:'].includes(new URL(url).protocol), 'Use an HTTP(S) URL');

/** Books are citation targets with a single linked curated set; no presentation metadata. */
export const BookAuthoring_Schema = Book_Insert_Schema.safeExtend({
    title: z.string().trim().min(1).max(300),
    url: bookUrl,
    signalSetId: z.string().trim().min(1).max(128),
}).strict();

/** A book citation must explicitly distinguish derivation from supporting evidence. */
export const SignalBookAuthoring_Schema = SignalBook_Insert_Schema.safeExtend({
    relationship: z.enum(signalBookRelationships),
    signalId: z.string().trim().min(1).max(128),
});

export type BookAuthoring = z.infer<typeof BookAuthoring_Schema>;
export type SignalBookAuthoring = z.infer<typeof SignalBookAuthoring_Schema>;
