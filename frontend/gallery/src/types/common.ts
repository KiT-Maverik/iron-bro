/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * Use in tests when mocking large external dependencies is more important than
 * typing every detail of third-party entities.
 */
export type TestAny = any;

/**
 * Temporary any for production code when type modeling is intentionally deferred.
 * Prefer replacing with a concrete type as soon as possible.
 */
export type TodoAny = any;

export type MakeNullable<T> = { [K in keyof T]: T[K] | null };
