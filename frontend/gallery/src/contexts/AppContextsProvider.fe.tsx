'use client';

import { type PropsWithChildren } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { apiQueryClient } from '@iron-bro/api-hooks';

import { AuthSessionBootstrap } from './AuthSessionBootstrap.fe';
import { UIProvider } from './UIProvider/UIProvider.fe';

export const AppContextsProvider = ({ children }: PropsWithChildren) => (
    <QueryClientProvider client={apiQueryClient}>
        <AuthSessionBootstrap />
        <ReactQueryDevtools buttonPosition="bottom-left" initialIsOpen={false} />
        <UIProvider>{children}</UIProvider>
    </QueryClientProvider>
);
