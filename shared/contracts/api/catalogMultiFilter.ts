import { z } from 'zod';

/** One comma-separated URL parameter per facet; single-value legacy links still work. */
export const MAX_CATALOG_FILTER_VALUES = 16;

export function splitCatalogFilter(value?: string): string[] {
    return value
        ? value
              .split(',')
              .map((part) => part.trim())
              .filter(Boolean)
        : [];
}

export function normalizeCatalogFilter(values: readonly string[]): string | undefined {
    const unique = [...new Set(values.map((value) => value.trim()).filter(Boolean))];
    return unique.length ? unique.sort().join(',') : undefined;
}

export const CatalogMultiFilter_Schema = z
    .string()
    .trim()
    .min(1)
    .max(MAX_CATALOG_FILTER_VALUES * 128 + MAX_CATALOG_FILTER_VALUES - 1)
    .refine(
        (raw) => {
            const values = raw.split(',');
            return (
                new Set(values.map((value) => value.trim())).size <= MAX_CATALOG_FILTER_VALUES &&
                values.every((value) => {
                    const item = value.trim();
                    return item.length > 0 && item.length <= 128 && !/[\u0000-\u001f\u007f]/.test(item);
                })
            );
        },
        { message: 'Expected 1–16 nonempty comma-separated values of at most 128 characters each' },
    )
    .transform((value) => normalizeCatalogFilter(value.split(','))!);

/** Agnostic cannot be combined with concrete applicability values. */
export const CatalogApplicabilityFilter_Schema = CatalogMultiFilter_Schema.refine(
    (value) => {
        const values = splitCatalogFilter(value);
        return !values.includes('agnostic') || values.length === 1;
    },
    { message: 'Agnostic only cannot be combined with concrete values' },
);

export function catalogEnumFilterSchema<T extends string>(allowed: readonly T[]) {
    const values = new Set<string>(allowed);
    return CatalogMultiFilter_Schema.refine((value) => splitCatalogFilter(value).every((item) => values.has(item)), {
        message: 'Invalid catalog filter value',
    });
}
