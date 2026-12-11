/** Allowed per-session operations after a fresh human email OTP. Never grant these to an agent session. */
export const ownerSuperuserScopes = [
    'password:change',
    'email:change',
    'api-key:generate',
    'api-key:rotate',
    'api-key:revoke',
    'reviews:anonymization',
    'reviews:delete',
    'reviews:safeguards',
    'rewards:manage',
] as const;

export type OwnerSuperuserScope = (typeof ownerSuperuserScopes)[number];
