import { z } from 'zod';

import { parseContract, parseZodWithInputReport } from './parseContract.utils';

describe('contractSchema utils', () => {
    const schema = z.object({
        id: z.number(),
        nested: z.object({
            name: z.string(),
        }),
        tags: z.array(
            z.object({
                value: z.string(),
            }),
        ),
    });

    it('should parse valid contract payload', () => {
        expect(
            parseContract(schema, {
                id: 1,
                nested: { name: 'sender' },
                tags: [{ value: 'a' }],
            }),
        ).toEqual({
            id: 1,
            nested: { name: 'sender' },
            tags: [{ value: 'a' }],
        });
    });

    it('should reject unknown keys recursively', () => {
        expect(() =>
            parseContract(schema, {
                id: 1,
                nested: { extra: 'x', name: 'sender' },
                tags: [{ value: 'a' }],
            }),
        ).toThrow();
    });

    it('should keep non-strict zod parse behavior for parseZodWithInputReport', () => {
        expect(
            parseZodWithInputReport(schema, {
                id: 1,
                nested: { extra: 'x', name: 'sender' },
                tags: [{ value: 'a' }],
                extraRoot: true,
            }),
        ).toEqual({
            id: 1,
            nested: { name: 'sender' },
            tags: [{ value: 'a' }],
        });
    });

    it('should reject unknown keys inside wrapped object schemas', () => {
        const wrappedStrictSchema = z.object({
            optionalItem: z.object({ value: z.string() }).optional(),
            nullableItem: z.object({ value: z.string() }).nullable(),
            withDefault: z.object({ enabled: z.boolean() }).default({ enabled: true }),
            readonlyItem: z.object({ value: z.string() }).readonly(),
            lazyItem: z.lazy(() => z.object({ value: z.string() })),
        });

        expect(() =>
            parseContract(wrappedStrictSchema, {
                optionalItem: { value: 'ok', extra: true },
                nullableItem: { value: 'ok' },
                readonlyItem: { value: 'read-only' },
                lazyItem: { value: 'lazy' },
            }),
        ).toThrow();

        expect(() =>
            parseContract(wrappedStrictSchema, {
                nullableItem: { value: 'ok', extra: true },
                readonlyItem: { value: 'read-only' },
                lazyItem: { value: 'lazy' },
            }),
        ).toThrow();

        expect(() =>
            parseContract(wrappedStrictSchema, {
                nullableItem: { value: 'ok' },
                withDefault: { enabled: true, extra: true },
                readonlyItem: { value: 'read-only' },
                lazyItem: { value: 'lazy' },
            }),
        ).toThrow();

        expect(() =>
            parseContract(wrappedStrictSchema, {
                nullableItem: { value: 'ok' },
                readonlyItem: { value: 'read-only', extra: true },
                lazyItem: { value: 'lazy' },
            }),
        ).toThrow();

        expect(() =>
            parseContract(wrappedStrictSchema, {
                nullableItem: { value: 'ok' },
                readonlyItem: { value: 'read-only' },
                lazyItem: { value: 'lazy', extra: true },
            }),
        ).toThrow();
    });
});
