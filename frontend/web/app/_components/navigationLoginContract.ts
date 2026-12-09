/**
 * The existing #248 same-origin form action contract. The login handlers use
 * request.formData() and 303 redirects; do not fetch them as JSON.
 */
export const loginActions = {
    otp: '/api/auth/login/email-start',
    password: '/api/auth/login/password',
    agent: '/api/auth/login/agent',
} as const;
export type LoginMode = keyof typeof loginActions;
