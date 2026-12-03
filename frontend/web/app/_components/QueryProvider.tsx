'use client';

import { QueryClientProvider } from '@tanstack/react-query';
import { createApiQueryClient } from '@iron-bro/api-hooks/query-client';
import { useState, type ReactNode } from 'react';

/** One QueryClient per mounted app tree; never share cached queries between SSR requests. */
export function QueryProvider({ children }: { children: ReactNode }) {
    const [queryClient] = useState(createApiQueryClient);
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
