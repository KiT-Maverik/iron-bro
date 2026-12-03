import { useQuery } from '@tanstack/react-query';
import { publicQueryOptions } from '../../queries/public.js';

export function useListBooks() {
    const query = useQuery(publicQueryOptions.books());
    return { books: query.data?.books ?? [], listBooks: query } as const;
}
