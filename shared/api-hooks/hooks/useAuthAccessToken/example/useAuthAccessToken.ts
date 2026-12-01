/**
 * ARCHIVED ART EXAMPLE — NOT ACTIVE, EXPORTED, TYPECHECKED OR EXECUTABLE.
 * Source: shared/api-hooks/hooks/useAuthAccessToken/useAuthAccessToken.hook.ts
 * Distinct reusable idea: React useSyncExternalStore adapter for subscription to an external state source.
 *
 * Art endpoint clients, auth state, and request contracts no longer exist.
 * Do not copy the old imports or auth assumptions. Adapt only the pattern
 * to Iron Bro schemas, access policies, and stable TanStack Query keys.
 * Lines below are commented verbatim for reference.
 */
// import { useSyncExternalStore } from 'react';
// 
// import { getAccessToken, subscribeToAccessToken } from '@iron-bro/api';
// 
// const subscribe = (onStoreChange: () => void) =>
//     subscribeToAccessToken(() => {
//         onStoreChange();
//     });
// 
// const getSnapshot = () => getAccessToken();
// 
// export const useAuthAccessToken = () => useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
// 
