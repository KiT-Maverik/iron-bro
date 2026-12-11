import { getPasswordConstraintStatus, passwordConstraints } from '@iron-bro/contracts/api';
import styles from './PasswordValidator.module.css';

type PasswordValidatorProps = {
    password: string;
    id?: string;
};

/** A compact, live checklist of the actual server-side password rules. */
export function PasswordValidator({ password, id }: PasswordValidatorProps) {
    const status = getPasswordConstraintStatus(password);
    const checks = [
        { label: `Min ${passwordConstraints.minLength} bytes`, valid: status.minimumLength, emoji: '😎' },
        { label: `Max ${passwordConstraints.maxBytes} bytes`, valid: status.maximumLength, emoji: '😉' },
        { label: `Min ${passwordConstraints.minLength} characters excluding surrounding whitespace`, valid: status.trimmedLength, emoji: '🫡' },
        { label: 'At least 1 letter (A–Z, a–z)', valid: status.letter, emoji: '😘' },
        { label: 'At least 1 character outside A–Z / a–z (e.g. 0–9, !, @)', valid: status.nonLetter, emoji: '🤟' },
        { label: 'Not passwordpassword, 123456789012, qwertyqwerty or ironbroironbro (any case)', valid: status.notCommon, emoji: '🙀' },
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
