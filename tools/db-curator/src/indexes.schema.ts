import { z } from 'zod';

/**
 * Dedicated allowlist of exportable catalog columns. No reporters, user records,
 * review content, analytics or other private/sensitive tables.
 * Unlike junction tables these entities have their own UUID primary key.
 */
export const INDEX_COLUMNS = {
    signals: {
        id: 'id',
        slug: 'slug',
        name: 'name',
        summary: 'summary',
        source: 'source',
        description: 'description',
        category: 'category',
        index: 'index',
        areas: 'areas',
        languages: 'languages',
        frameworks: 'frameworks',
        architectureStyles: 'architecture_styles',
        runtimes: 'runtimes',
        ecosystems: 'ecosystems',
        tools: 'tools',
        agentEnvironments: 'agent_environments',
        problem: 'problem',
        consequences: 'consequences',
        detection: 'detection',
        recommendations: 'recommendations',
        exceptions: 'exceptions',
        weight: 'weight',
        rating: 'rating',
        performanceScore: 'performance_score',
        createdAt: 'created_at',
        updatedAt: 'updated_at',
    },
    signal_sets: {
        id: 'id',
        slug: 'slug',
        name: 'name',
        description: 'description',
        type: 'type',
        weight: 'weight',
        rating: 'rating',
        performanceScore: 'performance_score',
    },
    publications: {
        id: 'id',
        slug: 'slug',
        title: 'title',
        type: 'type',
        year: 'year',
        publisher: 'publisher',
        authors: 'authors',
        url: 'url',
    },
    books: {
        id: 'id',
        slug: 'slug',
        title: 'title',
        subtitle: 'subtitle',
        description: 'description',
        authors: 'authors',
        authorDescription: 'author_description',
        coverUrl: 'cover_url',
        url: 'url',
        publicationYear: 'publication_year',
        isbn: 'isbn',
        signalSetId: 'signal_set_id',
        createdAt: 'created_at',
        updatedAt: 'updated_at',
    },
} as const;

export const INDEX_TABLES = ['signals', 'signal_sets', 'publications', 'books'] as const;
export type IndexTable = (typeof INDEX_TABLES)[number];
export type IndexField<T extends IndexTable> = T extends IndexTable ? keyof (typeof INDEX_COLUMNS)[T] & string : never;
export type IndexName = `${IndexTable}__${string}`;
const profileNameSchema = z.string().regex(/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/, 'Invalid index profile name');
const indexNameSchema = z.string().regex(/^[a-z][a-z0-9_]*__[a-z][a-z0-9-]*$/, 'Use table__profile');

export type IndexConfig<T extends IndexTable = IndexTable> = {
    table: T;
    name: string;
    fields: readonly IndexField<T>[];
    orderBy: IndexField<T>;
    order: 'asc' | 'desc';
    maxRows: number | null;
    maxTextChars: number | null;
    maxArrayItems: number | null;
};

const configSchema = z
    .object({
        table: z.enum(INDEX_TABLES),
        name: profileNameSchema,
        fields: z.array(z.string().min(1)).min(1).max(24),
        orderBy: z.string().min(1),
        order: z.enum(['asc', 'desc']),
        maxRows: z.number().int().min(1).max(1_000_000).nullable(),
        maxTextChars: z.number().int().min(16).max(4000).nullable(),
        maxArrayItems: z.number().int().min(1).max(100).nullable(),
    })
    .strict();

export const indexSelectionSchema = z
    .object({
        indexes: z.union([
            z.literal('all'),
            z
                .array(indexNameSchema)
                .min(1)
                .max(200)
                .refine((names) => new Set(names).size === names.length, 'Index names must be unique'),
        ]),
    })
    .strict();

/** Validate every requested identifier before constructing any filesystem path. */
export function parseIndexName(value: string): { index: IndexName; table: IndexTable; name: string } {
    indexNameSchema.parse(value);
    const [table, name] = value.split('__');
    if (!(INDEX_TABLES as readonly string[]).includes(table) || !name)
        throw new Error('Unsupported index name: ' + value);
    profileNameSchema.parse(name);
    return { index: value as IndexName, table: table as IndexTable, name };
}

export function selectedIndexNames(input: unknown): 'all' | IndexName[] {
    const parsed = indexSelectionSchema.parse(input);
    if (parsed.indexes === 'all') return 'all';
    return parsed.indexes.map((value) => parseIndexName(value).index);
}

export function indexNameForConfig<T extends IndexTable>(config: IndexConfig<T>): IndexName {
    return `${config.table}__${config.name}` as IndexName;
}

/** Validate that all identifiers map to known columns for exactly this table. */
export function parseIndexConfig<T extends IndexTable>(table: T, name: string, raw: unknown): IndexConfig<T> {
    const parsed = configSchema.parse(raw);
    profileNameSchema.parse(name);
    if (parsed.table !== table || parsed.name !== name)
        throw new Error(table + '__' + name + ': config table/name must match the filename');
    const columns = INDEX_COLUMNS[table] as Record<string, string>;
    if (parsed.fields.includes('id'))
        throw new Error(table + ': id is mandatory and automatically included; omit it from fields');
    if (new Set(parsed.fields).size !== parsed.fields.length)
        throw new Error(table + ': fields must not contain duplicates');
    for (const field of [...parsed.fields, parsed.orderBy]) {
        if (!Object.prototype.hasOwnProperty.call(columns, field))
            throw new Error(table + ': column not allowed in index: ' + field);
    }
    return {
        table,
        name,
        fields: parsed.fields as IndexField<T>[],
        orderBy: parsed.orderBy as IndexField<T>,
        order: parsed.order,
        maxRows: parsed.maxRows,
        maxTextChars: parsed.maxTextChars,
        maxArrayItems: parsed.maxArrayItems,
    };
}

/** Always include the DB UUID; id cannot be disabled by config. */
export function fieldsToExport<T extends IndexTable>(config: IndexConfig<T>): readonly string[] {
    return ['id', ...config.fields];
}

export function compactValue(value: unknown, maxTextChars: number | null, maxArrayItems: number | null): unknown {
    if (typeof value === 'string') {
        if (maxTextChars === null || value.length <= maxTextChars) return value;
        return value.slice(0, maxTextChars);
    }
    if (Array.isArray(value)) {
        return (maxArrayItems === null ? value : value.slice(0, maxArrayItems)).map((item) =>
            compactValue(item, maxTextChars, maxArrayItems),
        );
    }
    return value;
}
