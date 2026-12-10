import {
    ironbroProfileConstraints,
    ironbroProfileLengthValid,
    reservedIronbroUsernames,
} from '@iron-bro/db/safe';

export type FieldFeedback = { invalid: boolean; error: string | null };

/** Presentation diagnostics only. Acceptance always uses the canonical DB constraints. */
export function displayNameFeedback(value: string): FieldFeedback {
    const limits = ironbroProfileConstraints.displayName;
    return {
        invalid: !ironbroProfileLengthValid(value, limits) || !ironbroProfileLengthValid(value.trim(), limits),
        error: !value.trim() ? 'is required' : null,
    };
}

export function bioFeedback(value: string): FieldFeedback {
    const limits = ironbroProfileConstraints.bio;
    return {
        invalid: !ironbroProfileLengthValid(value, limits) || !ironbroProfileLengthValid(value.trim(), limits),
        error: null,
    };
}

export function aliasFeedback(value: string, taken = false): FieldFeedback {
    const limits = ironbroProfileConstraints.username;
    const reserved = reservedIronbroUsernames.some((name) => name === value);
    const invalid = !ironbroProfileLengthValid(value, limits) || !limits.regex.test(value) || reserved || taken;
    const error = !value
        ? 'is required'
        : /\s/u.test(value)
          ? 'no spaces'
          : /[^\x00-\x7F]/u.test(value)
            ? 'no unicode'
            : /[^A-Za-z0-9-]/u.test(value)
              ? 'no special symbols'
              : /[A-Z]/u.test(value)
                ? 'lowercase only'
                : !/^[a-z]/u.test(value)
                  ? 'must start with a letter'
                  : reserved || taken
                    ? 'is taken'
                    : null;
    return { invalid, error };
}
