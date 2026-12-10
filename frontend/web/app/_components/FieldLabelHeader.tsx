import { CharacterCounter } from './CharacterCounter';
import styles from './FieldLabelHeader.module.css';

type FieldLabelHeaderProps = {
    label: string;
    required?: boolean;
    error?: string | null;
    errorId?: string;
    invalid?: boolean;
} & (
    | { showCounter: true; current: number; maximum: number }
    | { showCounter?: false; current?: never; maximum?: never }
);

/** Shared input heading: name, inline validation feedback, and optional counter. */
export function FieldLabelHeader({
    label,
    required = false,
    error,
    errorId,
    invalid = false,
    showCounter,
    current,
    maximum,
}: FieldLabelHeaderProps) {
    const hasError = invalid || Boolean(error);

    return (
        <span className={[styles.header, hasError ? styles.invalid : ''].filter(Boolean).join(' ')}>
            <span className={styles.heading}>
                <span>
                    {label}{required && <span className={styles.required} aria-hidden="true"> *</span>}
                </span>
                {error && (
                    <span id={errorId} className={styles.error} role="status">
                        {error}
                    </span>
                )}
            </span>
            {showCounter && (
                <CharacterCounter current={current} maximum={maximum} invalid={hasError} />
            )}
        </span>
    );
}
