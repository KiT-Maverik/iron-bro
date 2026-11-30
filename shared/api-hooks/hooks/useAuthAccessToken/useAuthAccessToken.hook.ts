import { useSyncExternalStore } from 'react';

import { getAccessToken, subscribeToAccessToken } from '@art/api';

const subscribe = (onStoreChange: () => void) =>
    subscribeToAccessToken(() => {
        onStoreChange();
    });

const getSnapshot = () => getAccessToken();

export const useAuthAccessToken = () => useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
