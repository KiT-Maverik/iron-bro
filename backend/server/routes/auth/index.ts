import { getCurrentUserRouter } from './getCurrentUser/getCurrentUser';
import { loginRouter } from './login/login';
import { logoutRouter } from './logout/logout';
import { refreshSessionRouter } from './refreshSession/refreshSession';
import { registerRouter } from './register/register';
import { restorePasswordRouter } from './restorePassword/restorePassword';

export const publicAuthRoutes = [
    loginRouter,
    registerRouter,
    restorePasswordRouter,
    refreshSessionRouter,
    logoutRouter,
];

export const protectedAuthRoutes = [getCurrentUserRouter];
