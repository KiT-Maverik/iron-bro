import styles from './CharacterCounter.module.css';

type CharacterCounterProps = {
    current: number;
    maximum: number;
    invalid?: boolean;
};

/** Reusable current / maximum character indicator for text fields. */
export function CharacterCounter({ current, maximum, invalid = false }: CharacterCounterProps) {
    return (
        <span className={[styles.counter, invalid ? styles.invalid : ''].filter(Boolean).join(' ')}>
            {current} / {maximum}
        </span>
    );
}
