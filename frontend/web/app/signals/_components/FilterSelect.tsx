import styles from '../signals.module.css';

export type FilterOption = { value: string; label: string };

type FilterSelectProps = {
    label: string;
    value: string;
    options: readonly FilterOption[];
    onChange: (value: string) => void;
    hideLabel?: boolean;
};

/** Native select semantics with a custom themed chevron. */
export function FilterSelect({ label, value, options, onChange, hideLabel = false }: FilterSelectProps) {
    return (
        <label className={styles.filterField}>
            <span className={hideLabel ? styles.visuallyHidden : undefined}>{label}</span>
            <span className={styles.selectShell}>
                <select value={value} onChange={(event) => onChange(event.target.value)}>
                    {options.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
                <svg aria-hidden="true" viewBox="0 0 24 24" focusable="false" className={styles.selectChevron}>
                    <path
                        d="m6 9 6 6 6-6"
                        stroke="currentColor"
                        strokeWidth="2"
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            </span>
        </label>
    );
}
