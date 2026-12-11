'use client';

type SortOrder = 'asc' | 'desc';

type SortDirectionClasses = {
    button: string;
    label: string;
    hidden: string;
};

type Props = {
    order: SortOrder;
    onChange: (order: SortOrder) => void;
    disabled?: boolean;
    /** Each page supplies its own CSS module classes without duplicating behavior. */
    classes: SortDirectionClasses;
};

/** Shared accessible ASC/DESC toggle for catalog and account review lists. */
export function SortDirectionButton({ order, onChange, disabled = false, classes }: Props) {
    const next = order === 'asc' ? 'desc' : 'asc';
    return (
        <button
            type="button"
            className={classes.button}
            disabled={disabled}
            aria-label={`Sort direction: ${order === 'asc' ? 'ascending' : 'descending'}. Switch to ${next === 'asc' ? 'ascending' : 'descending'}`}
            title={`Change to ${next === 'asc' ? 'ascending' : 'descending'}`}
            onClick={() => onChange(next)}
        >
            <span className={classes.label} aria-hidden="true">
                <span className={order === 'asc' ? classes.hidden : undefined}>DESC</span>
                {order === 'asc' && <span>ASC</span>}
            </span>
        </button>
    );
}
