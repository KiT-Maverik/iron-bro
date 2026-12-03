import { useQuery } from '@tanstack/react-query';
import { publicQueryOptions } from '../../queries/public.js';

export function useGetBook(slug: string) {
    const query = useQuery(publicQueryOptions.book(slug));
    return { book: query.data ?? null, getBook: query } as const;
}
