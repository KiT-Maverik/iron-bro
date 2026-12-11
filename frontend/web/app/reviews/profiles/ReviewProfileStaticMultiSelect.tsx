'use client';

import { useLayoutEffect, useId, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react';
import { FieldLabelHeader } from '../../_components/FieldLabelHeader';
import { nextMultiSelectValues } from './multiSelectSelection';
import styles from '../reviews.module.css';

export type MultiSelectOption = { value: string; label: string; description?: string };

/**
 * Searchable checkbox multiselect. Hidden values are always submitted, including
 * while the auxiliary Signal Set directory is unavailable.
 */
export function ReviewProfileStaticMultiSelect({
    name,
    label,
    options,
    initialValues = [],
    placeholder = 'Any',
    disabled = false,
    maxSelected,
    value,
    onValuesChange,
    submitValues = true,
    exclusiveValue,
    selectionMode = 'multiple',
    hideLabel = false,
    compact = false,
}: {
    name: string;
    label: string;
    options: readonly MultiSelectOption[];
    initialValues?: readonly string[];
    placeholder?: string;
    disabled?: boolean;
    maxSelected?: number;
    /** Optional controlled mode for URL-backed catalog filters. */
    value?: readonly string[];
    onValuesChange?: (values: string[]) => void;
    submitValues?: boolean;
    exclusiveValue?: string;
    showLimitHint?: boolean;
    /** Share the same themed popover for single-choice controls without removable chips. */
    selectionMode?: 'single' | 'multiple';
    hideLabel?: boolean;
    compact?: boolean;
}) {
    const [localSelected, setLocalSelected] = useState<string[]>(() => [...new Set(initialValues)]);
    const selected = value ?? localSelected;
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [openUpwards, setOpenUpwards] = useState(false);
    const [availableMenuHeight, setAvailableMenuHeight] = useState<number>();
    const root = useRef<HTMLDivElement>(null);
    const searchRef = useRef<HTMLInputElement>(null);
    const menuId = useId();
    const summaryId = useId();
    const singleSelect = selectionMode === 'single';
    const atLimit = !singleSelect && maxSelected !== undefined && selected.length >= maxSelected;

    // The menu must be positioned before its first painted frame. A passive
    // effect briefly renders it underneath the trigger before flipping above.
    useLayoutEffect(() => {
        if (!open || disabled) return;
        const closeOutside = (event: PointerEvent) => {
            if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
        };
        const closeEscape = (event: globalThis.KeyboardEvent) => {
            if (event.key === 'Escape') {
                event.preventDefault();
                setOpen(false);
                root.current?.querySelector<HTMLButtonElement>('[aria-expanded]')?.focus();
            }
        };
        // Popovers close to the viewport bottom should expand upwards instead of
        // rendering inaccessible checkbox rows off-screen, including on mobile.
        const positionMenu = () => {
            const bounds = root.current?.getBoundingClientRect();
            if (!bounds) return;
            const below = Math.max(0, window.innerHeight - bounds.bottom - 12);
            const above = Math.max(0, bounds.top - 12);
            const upwards = below < 320 && above > below;
            setOpenUpwards(upwards);
            setAvailableMenuHeight(Math.max(64, Math.floor(upwards ? above : below)));
        };
        positionMenu();
        document.addEventListener('pointerdown', closeOutside);
        document.addEventListener('keydown', closeEscape);
        window.addEventListener('resize', positionMenu);
        window.addEventListener('scroll', positionMenu, true);
        if (singleSelect) {
            const radios = root.current?.querySelectorAll<HTMLInputElement>('[role="radiogroup"] input[type="radio"]');
            (Array.from(radios ?? []).find((radio) => radio.checked) ?? radios?.[0])?.focus({ preventScroll: true });
        } else {
            searchRef.current?.focus({ preventScroll: true });
        }
        return () => {
            document.removeEventListener('pointerdown', closeOutside);
            document.removeEventListener('keydown', closeEscape);
            window.removeEventListener('resize', positionMenu);
            window.removeEventListener('scroll', positionMenu, true);
        };
    }, [open, disabled, singleSelect]);

    const toggle = (item: string) => {
        const next = singleSelect ? [item] : nextMultiSelectValues(selected, item, maxSelected, exclusiveValue);
        if (next.length !== selected.length || next.some((value, index) => selected[index] !== value)) {
            if (value === undefined) setLocalSelected(next);
            onValuesChange?.(next);
        }
        if (singleSelect) {
            setOpen(false);
            // The chosen radio unmounts with its menu; return keyboard focus to the trigger.
            requestAnimationFrame(() => root.current?.querySelector<HTMLButtonElement>('[aria-expanded]')?.focus());
        }
    };
    const labels = new Map(options.map((option) => [option.value, option.label]));
    const selectedSummary =
        selected.length === 0
            ? placeholder
            : selected.length <= 2
              ? selected.map((item) => labels.get(item) ?? item).join(', ')
              : `${selected.length} selected`;
    const visible = options.filter((option) =>
        (option.label + ' ' + (option.description ?? '')).toLowerCase().includes(search.trim().toLowerCase()),
    );
    const canToggle = (item: string) =>
        singleSelect || !atLimit || selected.includes(item) || item === exclusiveValue || selected.includes(exclusiveValue ?? '');
    const selectFromSearch = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key !== 'Enter') return;
        // An unhandled Enter inside an input implicitly submits the parent form.
        event.preventDefault();
        const first =
            visible.find((option) => !selected.includes(option.value) && canToggle(option.value)) ??
            visible.find((option) => canToggle(option.value));
        if (first) toggle(first.value);
    };
    const closeOnBlur = (event: FocusEvent<HTMLDivElement>) => {
        // Clicking a label's non-focusable text can blur search with relatedTarget=null.
        // The outside pointerdown listener handles that case; don't unmount the
        // option before the label's default checkbox click can be dispatched.
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget as Node)) {
            setOpen(false);
        }
    };
    const toggleMenu = () => {
        if (disabled) return;
        setOpen((previous) => !previous);
        setSearch('');
    };

    return (
        <div
            className={[
                styles.field,
                styles.reviewProfileMultiField,
                singleSelect ? styles.reviewProfileSingleSelect : '',
                compact ? styles.reviewProfileCompact : '',
            ].filter(Boolean).join(' ')}
            ref={root}
            onBlur={closeOnBlur}
        >
            <span className={hideLabel ? styles.reviewProfileSelectionDescription : undefined}>
                {!singleSelect && maxSelected !== undefined
                    ? <FieldLabelHeader label={label} showCounter current={selected.length}
                        maximum={maxSelected} invalid={selected.length > maxSelected} />
                    : <FieldLabelHeader label={label} />}
            </span>
            <div
                className={styles.reviewProfileMultiControl}
                data-testid={`review-profile-control-${name}`}
                data-open={open}
                data-disabled={disabled}
                onClick={(event) => {
                    // Make the entire control hit area clickable, including blank
                    // space and selected chip text. Buttons handle their own clicks.
                    if (!(event.target as HTMLElement).closest('button, [data-selected-chip]')) toggleMenu();
                }}
            >
                <div className={styles.reviewProfileMultiContent}>
                    {singleSelect ? (
                        <span className={styles.reviewProfileSingleValue}>
                            {labels.get(selected[0] ?? '') ?? selected[0] ?? placeholder}
                        </span>
                    ) : (
                        <>
                            {selected.length === 0 && (
                                <span className={styles.reviewProfileMultiPlaceholder}>{placeholder}</span>
                            )}
                            <div className={styles.reviewProfileChips} aria-label={`Selected ${label.toLowerCase()}`}>
                        {selected.map((value) => (
                            <span
                                className={styles.reviewProfileChip}
                                key={value}
                                data-selected-chip
                                onClick={(event) => event.stopPropagation()}
                            >
                                <span>{labels.get(value) ?? value}</span>
                                <span className={styles.reviewProfileChipDivider} aria-hidden="true" />
                                <button
                                    type="button"
                                    disabled={disabled}
                                    onClick={(event) => {
                                        event.stopPropagation();
                                        toggle(value);
                                        // Removing a focused button unmounts it. Restore
                                        // a stable keyboard focus target without an
                                        // ephemeral control-wide focus ring on pointer use.
                                        if (event.detail === 0) {
                                            requestAnimationFrame(() => {
                                                root.current?.querySelector<HTMLButtonElement>('[aria-expanded]')?.focus();
                                            });
                                        }
                                    }}
                                    aria-label={`Remove ${labels.get(value) ?? value} from ${label}`}
                                    title="Remove"
                                >
                                    ×
                                </button>
                            </span>
                        ))}
                            </div>
                        </>
                    )}
                </div>
                <button
                    className={styles.reviewProfileMultiToggle}
                    type="button"
                    aria-label={label}
                    aria-describedby={summaryId}
                    aria-expanded={open}
                    aria-controls={open ? menuId : undefined}
                    disabled={disabled}
                    onClick={toggleMenu}
                >
                    <svg
                        className={styles.reviewProfileMultiChevron}
                        aria-hidden="true"
                        viewBox="0 0 20 20"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="m5 8 5 5 5-5" />
                    </svg>
                </button>
            </div>
            <span id={summaryId} className={styles.reviewProfileSelectionDescription}>
                {selected.length === 0
                    ? 'No options selected'
                    : singleSelect
                      ? `Selected option: ${selectedSummary}`
                      : selected.length > 2
                        ? selectedSummary
                        : `${selectedSummary}; ${selected.length} selected`}
            </span>
            {open && !disabled && (
                <div
                    id={menuId}
                    className={[styles.reviewProfileMultiMenu, singleSelect ? styles.reviewProfileSingleMenu : '']
                        .filter(Boolean)
                        .join(' ')}
                    data-side={openUpwards ? 'top' : 'bottom'}
                    style={{ maxHeight: availableMenuHeight }}
                >
                    {!singleSelect && (
                        <input
                            ref={searchRef}
                            aria-label={`Search ${label.toLowerCase()}`}
                            type="search"
                            value={search}
                            onKeyDown={selectFromSearch}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search options..."
                        />
                    )}
                    <div
                        className={styles.reviewProfileMultiOptions}
                        role={singleSelect ? 'radiogroup' : 'group'}
                        aria-label={label}
                    >
                        {visible.map((option) => (
                            <label
                                className={styles.reviewProfileMultiOption}
                                key={option.value}
                                data-testid={`review-profile-option-${name}-${option.value}`}
                            >
                                <input
                                    type={singleSelect ? 'radio' : 'checkbox'}
                                    name={singleSelect ? `${name}-${menuId}` : undefined}
                                    checked={selected.includes(option.value)}
                                    disabled={!canToggle(option.value)}
                                    onChange={() => toggle(option.value)}
                                />
                                <span>
                                    {option.label}
                                    {option.description && <small>{option.description}</small>}
                                </span>
                            </label>
                        ))}
                        {!visible.length && <p className={styles.hint}>No matching options</p>}
                    </div>
                </div>
            )}
            {submitValues && selected.map((value) => <input type="hidden" name={name} value={value} key={value} />)}
        </div>
    );
}
