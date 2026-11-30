import { z } from 'zod';

type NullableShape<TShape extends z.ZodRawShape> = {
    [K in keyof TShape]: z.ZodNullable<TShape[K]>;
};

export const makeFieldsNullable = <TShape extends z.ZodRawShape>(schema: z.ZodObject<TShape>) => {
    const nullableShape = Object.fromEntries(
        Object.entries(schema.shape).map(([key, value]) => [key, (value as z.ZodTypeAny).nullable()]),
    ) as unknown as NullableShape<TShape>;

    return z.object(nullableShape);
};
