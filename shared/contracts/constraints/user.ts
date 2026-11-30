export const password_Constraints = {
        minLength: 8,
        maxLength: 128,
        patterns: {
            lowercase: /[a-z]/,
            uppercase: /[A-Z]/,
            digit: /\d/,
            specialCharacter: /[^A-Za-z0-9]/,
        },
} as const;
