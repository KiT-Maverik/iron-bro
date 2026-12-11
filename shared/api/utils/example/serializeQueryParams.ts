/**
 * ARCHIVAL EXAMPLE ONLY (retired Art nested-query serializer).
 * Original: shared/api/utils/serializeQueryParams/serializeQueryParams.utils.ts
 * This recursive object/array/date encoding is not covered by Iron Bro's
 * current flat `URLSearchParams` client. Preserve only as a possible reference
 * for a future explicitly contracted complex-filter API. Do not wire it into
 * public GET or MCP clients without defining the matching server parser.
 * Not compiled, imported or exported by the package.
 */

type QueryParamValue =
    string | number | boolean | null | undefined | Date | QueryParamValue[] | { [key: string]: QueryParamValue };

type QueryParamRecord = Record<string, QueryParamValue>;

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
    Object.prototype.toString.call(value) === '[object Object]';

const encode = (value: string): string => encodeURIComponent(value);

const appendValue = (pairs: string[], key: string, value: QueryParamValue): void => {
    if (value === undefined || value === null) {
        return;
    }

    if (value instanceof Date) {
        pairs.push(`${encode(key)}=${encode(value.toISOString())}`);
        return;
    }

    if (Array.isArray(value)) {
        value.forEach((item, index) => {
            if (item === undefined || item === null) {
                return;
            }

            const nextKey = isPlainObject(item) || Array.isArray(item) ? `${key}[${index}]` : `${key}[]`;

            appendValue(pairs, nextKey, item);
        });

        return;
    }

    if (isPlainObject(value)) {
        Object.entries(value).forEach(([nestedKey, nestedValue]) => {
            appendValue(pairs, `${key}[${nestedKey}]`, nestedValue as QueryParamValue);
        });

        return;
    }

    pairs.push(`${encode(key)}=${encode(String(value))}`);
};

const serializeQueryParams = (params: QueryParamRecord): string => {
    const pairs: string[] = [];

    Object.entries(params).forEach(([key, value]) => {
        appendValue(pairs, key, value);
    });

    return pairs.join('&');
};
