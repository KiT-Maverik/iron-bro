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
        remediation: 'remediation',
        exceptions: 'exceptions',
    },
    signal_sets: {
        id: 'id',
        slug: 'slug',
        name: 'name',
        description: 'description',
        type: 'type',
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
        publicationYear: 'publication_year',
        isbn: 'isbn',
        signalSetId: 'signal_set_id',
    },
} as const;

export const INDEX_TABLES = ['signals', 'signal_sets', 'publications', 'books'] as const;
export type IndexTable = (typeof INDEX_TABLES)[number];
export type IndexField<T extends IndexTable> = T extends IndexTable ? keyof (typeof INDEX_COLUMNS)[T] & string : never;

export type IndexConfig<T extends IndexTable = IndexTable> = {
    table: T;
    fields: readonly IndexField<T>[];
    orderBy: IndexField<T>;
    order: 'asc' | 'desc';
    maxRows: number | null;
    maxTextChars: number;
    maxArrayItems: number;
};

const configSchema = z
    .object({
        table: z.enum(INDEX_TABLES),
        fields: z.array(z.string().min(1)).min(1).max(20),
        orderBy: z.string().min(1),
        order: z.enum(['asc', 'desc']),
        maxRows: z.number().int().min(1).max(1_000_000).nullable(),
        maxTextChars: z.number().int().min(16).max(4000),
        maxArrayItems: z.number().int().min(1).max(100),
    })
    .strict();

export const indexSelectionSchema = z
    .object({
        tables: z.union([z.literal('all'), z.array(z.enum(INDEX_TABLES)).min(1).max(INDEX_TABLES.length)]),
    })
    .strict();

export function selectedIndexTables(input: unknown): IndexTable[] {
    const { tables } = indexSelectionSchema.parse(input);
    return tables === 'all' ? [...INDEX_TABLES] : [...new Set(tables)];
}

/** Validate that all identifiers map to known columns for exactly this table. */
export function parseIndexConfig<T extends IndexTable>(table: T, raw: unknown): IndexConfig<T> {
    const parsed = configSchema.parse(raw);
    if (parsed.table !== table) throw new Error(table + ': config.table must match the configuration filename');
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

export function compactValue(value: unknown, maxTextChars: number, maxArrayItems: number): unknown {
    if (typeof value === 'string') {
        if (value.length <= maxTextChars) return value;
        return value.slice(0, maxTextChars);
    }
    if (Array.isArray(value)) {
        return value.slice(0, maxArrayItems).map((item) => compactValue(item, maxTextChars, maxArrayItems));
    }
    return value;
}
