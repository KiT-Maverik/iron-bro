import { getPasswordConstraintStatus, password_Constraints } from '@iron-bro/contracts/constraints';
import styles from './PasswordValidator.module.css';

type PasswordValidatorProps = {
    password: string;
    id?: string;
};

/** A compact, live checklist of the actual server-side password rules. */
export function PasswordValidator({ password, id }: PasswordValidatorProps) {
    const status = getPasswordConstraintStatus(password);
    const checks = [
        { label: `Minimum length: ${password_Constraints.minLength} bytes`, valid: status.minimumLength, emoji: '😎' },
        { label: `Maximum length: ${password_Constraints.maxLength} bytes`, valid: status.maximumLength, emoji: '😉' },
        { label: 'Uppercase letter', valid: status.uppercase, emoji: '🫡' },
        { label: 'Lowercase letter', valid: status.lowercase, emoji: '😘' },
        { label: 'Number', valid: status.digit, emoji: '🤟' },
        { label: 'Special character', valid: status.specialCharacter, emoji: '🙀' },
    ];

    return (
        <ul id={id} className={styles.checklist} aria-label="Password requirements">
            {checks.map(({ label, valid, emoji }) => (
                <li key={label} className={styles.check} data-valid={valid}>
                    <span className={styles.label}>{label}</span>
                    <span className={styles.emoji} aria-hidden="true">{valid ? emoji : '⚪'}</span>
                    <span className={styles.srOnly}>{valid ? ' — satisfied' : ' — not satisfied'}</span>
                </li>
            ))}
        </ul>
    );
}
