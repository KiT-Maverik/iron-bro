export type UseCaseAccess = 'all' | 'free' | 'premium';

/** Keep source order stable while filtering recipes by plan. */
export function filterUseCasesByAccess<T extends { readonly requiresPremium: boolean }>(
    items: readonly T[],
    access: UseCaseAccess,
): T[] {
    if (access === 'all') return [...items];
    return items.filter((item) => item.requiresPremium === (access === 'premium'));
}
