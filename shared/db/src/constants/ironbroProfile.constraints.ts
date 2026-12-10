import type { RefinementConfig } from '../types/refinement.types.js';

/** Shared profile limits for PostgreSQL checks, HTTP validation, and browser forms.
 * The alias @ marker is display-only; it is never persisted or counted.
 */
const aliasLength = { minLength: 3, maxLength: 64 } as const;
const aliasPattern = new RegExp(
    `^[a-z][a-z0-9-]{${aliasLength.minLength - 1},${aliasLength.maxLength - 1}}$`,
);

export const ironbroProfileConstraints = {
    username: { type: 'string', ...aliasLength, regex: aliasPattern },
    displayName: { type: 'string', minLength: 2, maxLength: 64, normalize: { trim: true } },
    bio: { type: 'string', minLength: 0, maxLength: 500, normalize: { trim: true } },
} as const satisfies RefinementConfig;

export const reservedIronbroUsernames = ['admin', 'api', 'system', 'support', 'ironbro'] as const;

/** PostgreSQL length counts Unicode code points, unlike JS .length (UTF-16 units). */
export function ironbroProfileTextLength(value: string): number {
    return Array.from(value).length;
}

export function ironbroProfileLengthValid(
    value: string,
    limits: { minLength: number; maxLength: number },
): boolean {
    const length = ironbroProfileTextLength(value);
    return length >= limits.minLength && length <= limits.maxLength;
}
