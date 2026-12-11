'use client';

import { ReviewProfileMultiSelect } from '../../reviews/profiles/ReviewProfileMultiSelect';

export type FilterOption = { value: string; label: string };

type FilterSelectProps = {
    label: string;
    value: string;
    options: readonly FilterOption[];
    onChange: (value: string) => void;
    hideLabel?: boolean;
    compact?: boolean;
};

/** Single selection shares the same themed popover, arrow and focus handling as catalog facets. */
export function FilterSelect({
    label,
    value,
    options,
    onChange,
    hideLabel = false,
    compact = false,
}: FilterSelectProps) {
    return (
        <ReviewProfileMultiSelect
            name="single-select"
            label={label}
            options={options}
            value={[value]}
            onValuesChange={(values) => {
                if (values[0] !== undefined) onChange(values[0]);
            }}
            selectionMode="single"
            hideLabel={hideLabel}
            compact={compact}
            submitValues={false}
            showLimitHint={false}
        />
    );
}
