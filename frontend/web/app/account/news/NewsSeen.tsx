'use client';

import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { newsStatusQueryKey } from '../_lib/newsStatusQueryKey';

/** Acknowledge only after the page has successfully loaded and mounted. */
export function NewsSeen({ latestNewsId }: { latestNewsId: number }) {
    const queryClient = useQueryClient();
    useEffect(() => {
        if (!latestNewsId) return;
        const form = new URLSearchParams({ lastSeenNewsId: String(latestNewsId) });
        void fetch('/api/account/news/seen', {
            method: 'POST',
            headers: { 'content-type': 'application/x-www-form-urlencoded' },
            body: form.toString(),
            cache: 'no-store',
        })
            .then(async (response) => {
                if (response.ok) await queryClient.invalidateQueries({ queryKey: newsStatusQueryKey });
            })
            .catch(() => {
                /* Retain the unread indicator if acknowledgement failed. */
            });
    }, [latestNewsId, queryClient]);
    return null;
}
