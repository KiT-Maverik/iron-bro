'use client';

import { useState } from 'react';
import { ironbroProfileTextLength, reviewProfileConstraints, safeDisplayNamePattern } from '@iron-bro/db/safe';
import { FieldLabelHeader } from '../../_components/FieldLabelHeader';
import styles from '../reviews.module.css';

type ProfileTextFieldName = 'name' | 'description';

/** Reuses the Iron Bro editor's shared field heading and live character counter. */
export function ReviewProfileTextField({
    field,
    initialValue = '',
}: {
    field: ProfileTextFieldName;
    initialValue?: string | null;
}) {
    const [value, setValue] = useState(initialValue ?? '');
    const [touched, setTouched] = useState(false);
    const limits = reviewProfileConstraints[field];
    const isName = field === 'name';
    const trimmed = value.trim();
    const count = ironbroProfileTextLength(value);
    const validLength = ironbroProfileTextLength(trimmed);
    const error = !touched
        ? null
        : isName && !trimmed
          ? 'is required'
          : trimmed && validLength < limits.minLength
            ? `at least ${limits.minLength} characters`
            : count > limits.maxLength || validLength > limits.maxLength
              ? `maximum ${limits.maxLength} characters`
              : trimmed && !safeDisplayNamePattern.test(trimmed)
                ? 'contains unsupported characters'
                : null;
    const invalid = Boolean(error);
    const errorId = `review-profile-${field}-error`;

    return (
        <label className={styles.field}>
            <FieldLabelHeader
                label={isName ? 'Profile name' : 'Description'}
                required={isName}
                error={error}
                errorId={errorId}
                invalid={invalid}
                showCounter
                current={count}
                maximum={limits.maxLength}
            />
            {isName ? (
                <input
                    name="name"
                    value={value}
                    onChange={(event) => {
                        setValue(event.target.value);
                        setTouched(true);
                    }}
                    onBlur={() => setTouched(true)}
                    minLength={limits.minLength}
                    maxLength={limits.maxLength}
                    aria-invalid={invalid}
                    aria-describedby={error ? errorId : undefined}
                    required
                />
            ) : (
                <textarea
                    name="description"
                    value={value}
                    onChange={(event) => {
                        setValue(event.target.value);
                        setTouched(true);
                    }}
                    onBlur={() => setTouched(true)}
                    minLength={limits.minLength}
                    maxLength={limits.maxLength}
                    aria-invalid={invalid}
                    aria-describedby={error ? errorId : undefined}
                />
            )}
        </label>
    );
}
