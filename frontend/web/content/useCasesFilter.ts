import type { UseCaseAccessCategory } from './useCase.types';

export type UseCaseAccess = 'all' | UseCaseAccessCategory;

/** Filter by capability categories, never by subscription/payment status. */
export function filterUseCasesByAccess<T extends { readonly accessCategory: UseCaseAccessCategory }>(
    items: readonly T[],
    access: UseCaseAccess,
): T[] {
    if (access === 'all') return [...items];
    return items.filter((item) => item.accessCategory === access);
}
