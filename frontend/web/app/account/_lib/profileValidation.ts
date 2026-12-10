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
        error: !value.trim() ? 'Is required' : null,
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
        ? 'Is required'
        : /\s/u.test(value)
          ? 'No spaces'
          : /[^\x00-\x7F]/u.test(value)
            ? 'No Unicode'
            : /[^A-Za-z0-9-]/u.test(value)
              ? 'No special symbols'
              : /[A-Z]/u.test(value)
                ? 'Lowercase only'
                : !/^[a-z]/u.test(value)
                  ? 'Must start with a letter'
                  : reserved || taken
                    ? 'Alias is taken'
                    : null;
    return { invalid, error };
}
