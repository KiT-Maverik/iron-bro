'use client';

import { useSyncExternalStore } from 'react';

const listeners = new Set<() => void>();
let clock: number | null = null;
let interval: ReturnType<typeof setInterval> | null = null;

function subscribe(listener: () => void) {
    listeners.add(listener);
    if (!interval) {
        clock = Date.now();
        interval = setInterval(() => {
            clock = Date.now();
            listeners.forEach((notify) => notify());
        }, 1000);
    }
    return () => {
        listeners.delete(listener);
        if (!listeners.size && interval) {
            clearInterval(interval);
            interval = null;
            clock = null;
        }
    };
}

const getSnapshot = () => clock;
const getServerSnapshot = () => null;

/** One inexpensive rendering clock for every Superuser consumer; no authorization state here. */
export function useSuperuserClock() {
    return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
