/** Browser-safe password policy shared by UI and server. Length limits are UTF-8 bytes. */
export const passwordConstraints = {
    minLength: 12,
    maxBytes: 256,
} as const;

const commonPasswords = new Set(['passwordpassword', '123456789012', 'qwertyqwerty', 'ironbroironbro']);

export function getPasswordConstraintStatus(password: string) {
    const bytes = new TextEncoder().encode(password).length;
    return {
        minimumLength: bytes >= passwordConstraints.minLength,
        maximumLength: bytes <= passwordConstraints.maxBytes,
        trimmedLength: password.trim().length >= passwordConstraints.minLength,
        letter: /[A-Za-z]/.test(password),
        nonLetter: /[^A-Za-z]/.test(password),
        notCommon: !commonPasswords.has(password.toLowerCase()),
    };
}

export function isValidNewPassword(password: string): boolean {
    return Object.values(getPasswordConstraintStatus(password)).every(Boolean);
}
