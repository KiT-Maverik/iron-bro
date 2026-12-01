'use client';

import { useEffect, type PropsWithChildren } from 'react';

import { useQueryClient } from '@tanstack/react-query';

import { clearAccessToken, refreshSession, setAccessToken } from '@iron-bro/api';
import { clearPersonalizedQueryCaches, invalidatePersonalizedQueryCaches } from '@iron-bro/api-hooks';

export const AuthSessionBootstrap = ({ children }: PropsWithChildren): JSX.Element => {
    const queryClient = useQueryClient();

    useEffect(() => {
        let isMounted = true;

        void refreshSession()
            .then((response) => {
                if (!isMounted) {
                    return;
                }

                setAccessToken(response.data.accessToken);
                queryClient.removeQueries({ queryKey: ['getCurrentUser'] });
                void queryClient.invalidateQueries({ queryKey: ['getCurrentUser'] });
                void invalidatePersonalizedQueryCaches(queryClient);
            })
            .catch(() => {
                if (!isMounted) {
                    return;
                }

                clearAccessToken();
                queryClient.removeQueries({ queryKey: ['getCurrentUser'] });
                clearPersonalizedQueryCaches(queryClient);
            });

        return () => {
            isMounted = false;
        };
    }, [queryClient]);

    return <>{children}</>;
};
