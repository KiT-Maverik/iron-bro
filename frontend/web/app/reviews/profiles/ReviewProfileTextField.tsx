'use client';

import { useState, type ChangeEvent, type FocusEvent } from 'react';
import { ironbroProfileTextLength, reviewProfileConstraints, safeDisplayNamePattern } from '@iron-bro/db/safe';
import { FieldLabelHeader } from '../../_components/FieldLabelHeader';
import styles from '../reviews.module.css';

export type ProfileTextFieldName = 'name' | 'description';

/** Reuses the Iron Bro editor's shared field heading and live character counter. */
export function ReviewProfileTextField({
    field,
    initialValue = '',
    onValidityChange,
}: {
    field: ProfileTextFieldName;
    initialValue?: string | null;
    onValidityChange?: (field: ProfileTextFieldName, valid: boolean) => void;
}) {
    const [value, setValue] = useState(initialValue ?? '');
    const [touched, setTouched] = useState(false);
    const limits = reviewProfileConstraints[field];
    const isName = field === 'name';
    const count = ironbroProfileTextLength(value);
    function validationError(next: string): string | null {
        const trimmed = next.trim();
        const length = ironbroProfileTextLength(next);
        const validLength = ironbroProfileTextLength(trimmed);
        if (isName && !trimmed) return 'is required';
        if (trimmed && validLength < limits.minLength) return `at least ${limits.minLength} characters`;
        if (length > limits.maxLength || validLength > limits.maxLength)
            return `maximum ${limits.maxLength} characters`;
        if (trimmed && !safeDisplayNamePattern.test(trimmed)) return 'contains unsupported characters';
        return null;
    }
    const error = touched ? validationError(value) : null;
    const invalid = Boolean(error);
    const errorId = `review-profile-${field}-error`;
    const onChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const next = event.currentTarget.value;
        const error = validationError(next);
        event.currentTarget.setCustomValidity(error ?? '');
        setValue(next);
        setTouched(true);
        onValidityChange?.(field, !error);
    };
    const onBlur = (event: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const error = validationError(event.currentTarget.value);
        event.currentTarget.setCustomValidity(error ?? '');
        setTouched(true);
        onValidityChange?.(field, !error);
    };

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
                    onChange={onChange}
                    onBlur={onBlur}
                    minLength={limits.minLength}
                    aria-invalid={invalid}
                    aria-describedby={error ? errorId : undefined}
                    required
                />
            ) : (
                <textarea
                    name="description"
                    value={value}
                    onChange={onChange}
                    onBlur={onBlur}
                    minLength={limits.minLength}
                    aria-invalid={invalid}
                    aria-describedby={error ? errorId : undefined}
                />
            )}
        </label>
    );
}
