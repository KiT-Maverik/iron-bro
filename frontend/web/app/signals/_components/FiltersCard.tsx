'use client';

import { useId, useState } from 'react';
import { SidebarCard, SidebarCardDivider, SidebarCardHeading } from '../../_components/SidebarCard';
import type { FilterOption } from './FilterSelect';
import { MAX_CATALOG_FILTER_VALUES, normalizeCatalogFilter, splitCatalogFilter } from '@iron-bro/contracts/api';
import { ReviewProfileMultiSelect } from '../../reviews/profiles/ReviewProfileMultiSelect';
import styles from '../signals.module.css';
import { Button } from '../../_components/Button';

/** Field identity is the URL query key; the card does not interpret its value. */
export type FilterFieldConfig<Key extends string = string> = {
    queryKey: Key;
    label: string;
    value: string;
    options: readonly FilterOption[];
};

type Props<Key extends string> = {
    fields: readonly FilterFieldConfig<Key>[];
    extraFields?: readonly FilterFieldConfig<Key>[];
    initiallyExpanded?: boolean;
    onFieldChange: (queryKey: Key, value: string) => void;
    onApply: () => void;
    onClear: () => void;
    applyDisabled: boolean;
    clearDisabled: boolean;
    applyLoading?: boolean;
    clearLoading?: boolean;
};

/** The same self-contained filter card across catalog and set-directory routes. */
export function FiltersCard<Key extends string>({
    fields,
    extraFields = [],
    initiallyExpanded = false,
    onFieldChange,
    onApply,
    onClear,
    applyDisabled,
    clearDisabled,
    applyLoading = false,
    clearLoading = false,
}: Props<Key>) {
    const [showMore, setShowMore] = useState(initiallyExpanded);
    const extraFieldsId = useId();
    const hasExtraFields = extraFields.length > 0;

    const renderField = (field: FilterFieldConfig<Key>) => (
        <ReviewProfileMultiSelect
            key={field.queryKey}
            name={field.queryKey}
            label={field.label}
            value={splitCatalogFilter(field.value === 'all' ? undefined : field.value)}
            options={field.options.filter((option) => option.value !== 'all')}
            placeholder={field.options.find((option) => option.value === 'all')?.label ?? 'All'}
            onValuesChange={(values) => onFieldChange(field.queryKey, normalizeCatalogFilter(values) ?? 'all')}
            maxSelected={MAX_CATALOG_FILTER_VALUES}
            showLimitHint={false}
            exclusiveValue={
                ['languages', 'frameworks', 'architectureStyles'].includes(field.queryKey) ? 'agnostic' : undefined
            }
            submitValues={false}
        />
    );

    return (
        <SidebarCard className={styles.filterCard}>
            <SidebarCardHeading>Filters</SidebarCardHeading>
            <SidebarCardDivider />
            {fields.map(renderField)}
            {hasExtraFields && (
                <div className={styles.moreFiltersSection}>
                    <button
                        type="button"
                        className={styles.moreFilters}
                        data-expanded={showMore}
                        onClick={() => setShowMore((previous) => !previous)}
                        aria-expanded={showMore}
                        aria-controls={extraFieldsId}
                        aria-label={showMore ? 'Hide extra filters' : 'See more filters'}
                    >
                        <span className={styles.moreFilterLabels} aria-hidden="true">
                            <span className={styles.moreLabelClosed}>See more filters</span>
                            <span className={styles.moreLabelOpen}>Hide extra filters</span>
                        </span>
                    </button>
                    <div
                        id={extraFieldsId}
                        className={styles.extraFilters}
                        data-expanded={showMore}
                        aria-hidden={!showMore}
                        inert={!showMore}
                    >
                        <div className={styles.extraFiltersInner}>{extraFields.map(renderField)}</div>
                    </div>
                </div>
            )}
            <div className={styles.filterActions}>
                <Button
                    variant="primary"
                    type="button"
                    className={styles.applyFilters}
                    disabled={applyDisabled}
                    loading={applyLoading}
                    onClick={onApply}
                >
                    Apply
                </Button>
                <Button
                    variant="secondary"
                    type="button"
                    className={styles.clearFilters}
                    disabled={clearDisabled}
                    loading={clearLoading}
                    onClick={onClear}
                >
                    Clear
                </Button>
            </div>
        </SidebarCard>
    );
}
