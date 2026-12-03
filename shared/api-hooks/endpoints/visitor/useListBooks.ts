import { useQuery } from '@tanstack/react-query';
import { listBooks } from '@iron-bro/api';

export function useListBooks() {
    const query = useQuery({ queryKey: ['books', 'list'] as const, queryFn: () => listBooks() });
    return { books: query.data?.books ?? [], listBooks: query } as const;
}
