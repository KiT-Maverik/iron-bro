import { useQuery } from '@tanstack/react-query';
import { getBook } from '@iron-bro/api';

export function useGetBook(slug: string) {
    const query = useQuery({
        queryKey: ['books', 'detail', slug] as const,
        queryFn: () => getBook({ slug }),
    });
    return { book: query.data ?? null, getBook: query } as const;
}
