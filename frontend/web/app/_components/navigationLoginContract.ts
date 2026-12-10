/** Supported sign-in methods and their canonical JSON BFF endpoints. */
export const loginActions = {
    otp: '/api/auth/modal-otp/start',
    password: '/api/auth/modal-login/password',
    agent: '/api/auth/modal-login/agent',
} as const;
export type LoginMode = keyof typeof loginActions;
