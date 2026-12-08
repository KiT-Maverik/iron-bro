import { z } from 'zod';
import {
    Source_Insert_Schema,
    Signal_Insert_Schema,
    SignalSet_Insert_Schema,
    SignalReporter_Schema,
    signalAreaValues,
    signalCategoryCodeValues,
} from '@iron-bro/db/safe';

/** Only these explicitly reviewed catalog tables are ever writable. */
export const TABLES = ['signals', 'signal_sets', 'sources', 'signal_set_members', 'signal_sources'] as const;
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

const sourceUrl = z
    .string()
    .trim()
    .url()
    .max(2048)
    .refine((value) => {
        if (!URL.canParse(value) || !value.toLowerCase().startsWith('http')) return false;
        const parsed = new URL(value);
        const authority = value.slice(value.indexOf('://') + 3).split(/[/?#]/, 1)[0];
        return (
            ['http:', 'https:'].includes(parsed.protocol) &&
            authority.length > 0 &&
            !authority.includes('@') &&
            !Array.from(value).some((character) => character.charCodeAt(0) <= 32) &&
            !parsed.username &&
            !parsed.password
        );
    })
    .transform((value) => new URL(value).href);

/** Typed URL reference: unlike a bare URL, this uniquely identifies a Source. */
const sourceRef = z
    .string()
    .refine((value) => {
        const delimiter = value.indexOf('|');
        if (delimiter < 0) return false;
        const type = value.slice(0, delimiter);
        return (
            ['book', 'article', 'repository'].includes(type) && sourceUrl.safeParse(value.slice(delimiter + 1)).success
        );
    }, 'Expected source reference in type|https://... format')
    .transform((value) => {
        const delimiter = value.indexOf('|');
        return value.slice(0, delimiter) + '|' + sourceUrl.parse(value.slice(delimiter + 1));
    });

const setFields = SignalSet_Insert_Schema.omit({
    id: true,
    weight: true,
    rating: true,
    performanceScore: true,
    sourceId: true,
})
    .safeExtend({
        slug,
        name: requiredText,
        description: nullableText,
        sourceRef: sourceRef.optional(),
    })
    .strict();

const sourceFields = Source_Insert_Schema.omit({ id: true })
    .safeExtend({
        type: z.enum(['book', 'article', 'repository']),
        title: requiredText,
        url: sourceUrl,
        affiliations: z
            .array(z.uuid())
            .refine((ids) => new Set(ids).size === ids.length, 'Duplicate affiliation')
            .optional(),
        lastReviewedCommitSha: z
            .string()
            .regex(/^[0-9a-f]{40}([0-9a-f]{24})?$/)
            .nullable()
            .optional(),
    })
    .strict();

export const INSERT_SCHEMAS = {
    signals: signalFields,
    signal_sets: setFields,
    sources: sourceFields,
    signal_set_members: z.object({ setSlug: slug, signalSlug: slug }).strict(),
    signal_sources: z.object({ signalSlug: slug, sourceRef }).strict(),
} as const;

/** Partial updates are allowed, but never change database-owned or natural identity. */
const update = <T extends z.ZodRawShape>(schema: z.ZodObject<T>) =>
    schema.partial().refine((value) => Object.keys(value).length > 0, 'Update must contain at least one field');
export const UPDATE_SCHEMAS = {
    signals: update(signalFields.omit({ slug: true, category: true })),
    signal_sets: update(setFields.omit({ slug: true })),
    sources: update(sourceFields.omit({ url: true, type: true })),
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
    signal_sets: { slug: 'slug', name: 'name', description: 'description', type: 'type', sourceRef: 'source_id' },
    sources: {
        type: 'type',
        title: 'title',
        url: 'url',
        affiliations: 'affiliations',
        lastReviewedCommitSha: 'last_reviewed_commit_sha',
    },
    signal_set_members: { setSlug: 'set_id', signalSlug: 'signal_id' },
    signal_sources: { signalSlug: 'signal_id', sourceRef: 'source_id' },
};

/** Referenced independent entities are committed before dependent rows. */
export const PHASES: readonly (readonly TableName[])[] = [
    ['signals', 'signal_sets'],
    ['sources'],
    ['signal_set_members', 'signal_sources'],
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
