import { z } from 'zod';
import {
    Book_Insert_Schema,
    PublicationSeed_Schema,
    Signal_Insert_Schema,
    SignalSet_Insert_Schema,
    SignalReporter_Schema,
    signalAreaValues,
    signalCategoryCodeValues,
} from '@iron-bro/db/safe';

/** Only these explicitly reviewed catalog tables are ever writable. */
export const TABLES = [
    'signals',
    'signal_sets',
    'publications',
    'books',
    'signal_set_members',
    'signal_publications',
] as const;
export type TableName = (typeof TABLES)[number];
export type Operation = 'insert' | 'update';

export const slug = z
    .string()
    .min(1)
    .max(160)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const requiredText = z.string().trim().min(1);
const nullableText = z.string().trim().min(1).nullable().optional();
const safeAreas = z
    .array(z.enum(signalAreaValues))
    .min(1)
    .refine(
        (areas) => new Set(areas).size === areas.length && (!areas.includes('cross-cutting') || areas.length === 1),
        'Areas must be unique; cross-cutting must be the only area',
    );

/** DB-generated identity, index, and analytics are never supplied by an agent. */
const signalFields = Signal_Insert_Schema.omit({
    id: true,
    index: true,
    reporterUserId: true,
    weight: true,
    rating: true,
    performanceScore: true,
    createdAt: true,
    updatedAt: true,
})
    .safeExtend({
        slug,
        name: requiredText,
        summary: requiredText,
        source: z.enum(['human', 'ai']),
        category: z.enum(signalCategoryCodeValues),
        areas: safeAreas,
        problem: requiredText,
        consequences: requiredText,
        detection: requiredText,
        recommendations: requiredText,
        exceptions: requiredText,
        reporter: SignalReporter_Schema.nullable().optional(),
    })
    .strict();

const setFields = SignalSet_Insert_Schema.omit({
    id: true,
    weight: true,
    rating: true,
    performanceScore: true,
})
    .safeExtend({
        slug,
        name: requiredText,
        description: nullableText,
    })
    .strict();

const publicationFields = PublicationSeed_Schema;
const bookFields = Book_Insert_Schema.omit({
    id: true,
    signalSetId: true,
    createdAt: true,
    updatedAt: true,
})
    .safeExtend({
        slug,
        title: requiredText,
        description: requiredText,
        authors: z.array(requiredText).min(1),
        signalSetSlug: slug,
    })
    .strict();

export const INSERT_SCHEMAS = {
    signals: signalFields,
    signal_sets: setFields,
    publications: publicationFields,
    books: bookFields,
    signal_set_members: z.object({ setSlug: slug, signalSlug: slug }).strict(),
    signal_publications: z.object({ signalSlug: slug, publicationSlug: slug }).strict(),
} as const;

/** Partial updates are allowed, but never change database-owned or natural identity. */
const update = <T extends z.ZodRawShape>(schema: z.ZodObject<T>) =>
    schema.partial().refine((value) => Object.keys(value).length > 0, 'Update must contain at least one field');
export const UPDATE_SCHEMAS = {
    signals: update(signalFields.omit({ slug: true, category: true })),
    signal_sets: update(setFields.omit({ slug: true })),
    publications: update(publicationFields.omit({ slug: true })),
    books: update(bookFields.omit({ slug: true })),
} as const;

export const selectionSchema = z
    .object({
        tables: z.union([z.literal('all'), z.array(z.enum(TABLES)).min(1)]),
    })
    .strict();

export const applySchema = selectionSchema.safeExtend({
    planId: z.string().regex(/^[a-f0-9]{64}$/),
});

/** Fixed, reviewed input-field to SQL-column translation; no agent-generated identifiers. */
export const COLUMNS: Record<TableName, Record<string, string>> = {
    signals: {
        slug: 'slug',
        name: 'name',
        summary: 'summary',
        source: 'source',
        category: 'category',
        areas: 'areas',
        architectureStyles: 'architecture_styles',
        languages: 'languages',
        frameworks: 'frameworks',
        runtimes: 'runtimes',
        ecosystems: 'ecosystems',
        tools: 'tools',
        agentEnvironments: 'agent_environments',
        description: 'description',
        problem: 'problem',
        consequences: 'consequences',
        detection: 'detection',
        recommendations: 'recommendations',
        exceptions: 'exceptions',
        reporter: 'reporter',
    },
    signal_sets: { slug: 'slug', name: 'name', description: 'description', type: 'type' },
    publications: {
        slug: 'slug',
        type: 'type',
        title: 'title',
        url: 'url',
        year: 'year',
        publisher: 'publisher',
        authors: 'authors',
    },
    books: {
        slug: 'slug',
        title: 'title',
        subtitle: 'subtitle',
        description: 'description',
        authors: 'authors',
        authorDescription: 'author_description',
        coverUrl: 'cover_url',
        url: 'url',
        isbn: 'isbn',
        publicationYear: 'publication_year',
        signalSetSlug: 'signal_set_id',
    },
    signal_set_members: { setSlug: 'set_id', signalSlug: 'signal_id' },
    signal_publications: { signalSlug: 'signal_id', publicationSlug: 'publication_id' },
};

/** Referenced independent entities are committed before dependent rows. */
export const PHASES: readonly (readonly TableName[])[] = [
    ['signals', 'signal_sets', 'publications'],
    ['books'],
    ['signal_set_members', 'signal_publications'],
];

export function tablesFromSelection(tables: 'all' | TableName[]): TableName[] {
    return tables === 'all' ? [...TABLES] : [...new Set(tables)];
}

export function parseChange(table: TableName, operation: Operation, value: unknown): Record<string, unknown> {
    if (operation === 'insert') return INSERT_SCHEMAS[table].parse(value) as Record<string, unknown>;
    if (!(table in UPDATE_SCHEMAS)) throw new Error('Updates are not permitted for ' + table);
    const schema = UPDATE_SCHEMAS[table as keyof typeof UPDATE_SCHEMAS];
    return schema.parse(value) as Record<string, unknown>;
}
