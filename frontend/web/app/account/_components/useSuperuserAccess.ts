'use client';

import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { OwnerSuperuserScope } from '@iron-bro/db/safe';

export type AccountAccess = {
    tier: 'the-high-ground' | 'ainakin-slopwalker' | null;
    restrictionExpiresAt: string | null;
    superuserExpiresAt: string | null;
    superuserScopes: OwnerSuperuserScope[];
};

export const accessQueryKey = ['account', 'access'] as const;

export async function fetchSuperuserAccess(): Promise<AccountAccess> {
    const response = await fetch('/api/account/access', { credentials: 'same-origin', cache: 'no-store' });
    if (!response.ok) throw new Error('Could not load account access');
    return response.json() as Promise<AccountAccess>;
}

export function accessQueryOptions() {
    return {
        queryKey: accessQueryKey,
        queryFn: fetchSuperuserAccess,
        staleTime: 15_000,
        retry: false,
        refetchOnWindowFocus: true,
    } as const;
}

export function secondsRemaining(expiresAt: string | null, now: number | null) {
    if (!expiresAt || now === null) return null;
    return Math.max(0, Math.ceil((new Date(expiresAt).getTime() - now) / 1000));
}

export function countdownLabel(seconds: number) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const rest = seconds % 60;
    return hours > 0
        ? hours + ':' + String(minutes).padStart(2, '0') + ':' + String(rest).padStart(2, '0')
        : String(minutes).padStart(2, '0') + ':' + String(rest).padStart(2, '0');
}

export function compactCountdownLabel(seconds: number) {
    return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}

/** The query cache owns server state. Time is only a local rendering clock, never an authorization grant. */
export function useSuperuserAccess() {
    const query = useQuery(accessQueryOptions());
    const [now, setNow] = useState<number | null>(null);
    useEffect(() => {
        const initial = window.setTimeout(() => setNow(Date.now()), 0);
        const interval = window.setInterval(() => setNow(Date.now()), 1000);
        return () => {
            window.clearTimeout(initial);
            window.clearInterval(interval);
        };
    }, []);
    const remaining = secondsRemaining(query.data?.superuserExpiresAt ?? null, now);
    const elevated = remaining !== null && remaining > 0;
    const isAllowed = (scope: OwnerSuperuserScope) =>
        elevated && (query.data?.superuserScopes.includes(scope) ?? false);
    return {
        access: query.data,
        now,
        elevated,
        isAllowed,
        isLoading: query.isPending,
        error: query.error,
    };
}
