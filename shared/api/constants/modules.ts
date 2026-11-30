import { ApiModule } from '@types';

export const apiModule: Record<ApiModule, string> = {
    auth: '/api/auth/',
    admin: '/api/admin/',
    visitor: '/api/visitor/',
    user: '/api/user/',
    artist: '/api/artist/',
    publisher: '/api/publisher/',
    supplier: '/api/supplier/',
    store: '/api/store/',
} as const;
