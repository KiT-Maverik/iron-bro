/** Password length is measured in UTF-8 bytes. */
export const password_Constraints = {
    minLength: 12,
    maxLength: 256,
    patterns: {
        lowercase: /[a-z]/,
        uppercase: /[A-Z]/,
        digit: /\d/,
        specialCharacter: /[^A-Za-z0-9]/,
    },
} as const;

export function getPasswordConstraintStatus(password: string) {
    const bytes = new TextEncoder().encode(password).length;
    return {
        minimumLength: bytes >= password_Constraints.minLength,
        maximumLength: bytes <= password_Constraints.maxLength,
        uppercase: password_Constraints.patterns.uppercase.test(password),
        lowercase: password_Constraints.patterns.lowercase.test(password),
        digit: password_Constraints.patterns.digit.test(password),
        specialCharacter: password_Constraints.patterns.specialCharacter.test(password),
    };
}

export function isValidNewPassword(password: string): boolean {
    return Object.values(getPasswordConstraintStatus(password)).every(Boolean);
}
