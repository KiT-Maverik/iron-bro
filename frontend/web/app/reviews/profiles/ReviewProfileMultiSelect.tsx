'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { FieldLabelHeader } from '../../_components/FieldLabelHeader';
import styles from '../reviews.module.css';

export type MultiSelectOption = { value: string; label: string; description?: string };

/**
 * Searchable, accessible checkbox multiselect. Repeated hidden inputs preserve
 * selected UUIDs/enums in the same native form submission as the other fields.
 */
export function ReviewProfileMultiSelect({
    name,
    label,
    options,
    initialValues = [],
    placeholder = 'Any',
}: {
    name: string;
    label: string;
    options: readonly MultiSelectOption[];
    initialValues?: readonly string[];
    placeholder?: string;
}) {
    const [selected, setSelected] = useState<string[]>(() => [...new Set(initialValues)]);
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');
    const root = useRef<HTMLDivElement>(null);
    const searchRef = useRef<HTMLInputElement>(null);
    const menuId = useId();

    useEffect(() => {
        if (!open) return;
        const closeOutside = (event: PointerEvent) => {
            if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
        };
        const closeEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setOpen(false);
                root.current?.querySelector<HTMLButtonElement>('[aria-expanded]')?.focus();
            }
        };
        document.addEventListener('pointerdown', closeOutside);
        document.addEventListener('keydown', closeEscape);
        searchRef.current?.focus();
        return () => {
            document.removeEventListener('pointerdown', closeOutside);
            document.removeEventListener('keydown', closeEscape);
        };
    }, [open]);

    const toggle = (value: string) =>
        setSelected((prev) => prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]);
    const labels = new Map(options.map((option) => [option.value, option.label]));
    const visible = options.filter((option) =>
        (option.label + ' ' + (option.description ?? '')).toLowerCase().includes(search.trim().toLowerCase()),
    );

    return (
        <div className={`${styles.field} ${styles.reviewProfileMultiField}`} ref={root}>
            <FieldLabelHeader label={label} />
            <div className={styles.reviewProfileMultiControl}>
                <div className={styles.reviewProfileChips} aria-label={`Selected ${label.toLowerCase()}`}>
                    {selected.map((value) => (
                        <span className={styles.reviewProfileChip} key={value}>
                            <span>{labels.get(value) ?? value}</span>
                            <span className={styles.reviewProfileChipDivider} aria-hidden="true" />
                            <button type="button" onClick={() => toggle(value)}
                                aria-label={`Remove ${labels.get(value) ?? value}`} title="Remove">
                                ×
                            </button>
                        </span>
                    ))}
                </div>
                <button className={styles.reviewProfileMultiToggle} type="button"
                    aria-expanded={open} aria-controls={menuId}
                    onClick={() => { setOpen((previous) => !previous); setSearch(''); }}>
                    {selected.length ? 'Add more' : placeholder}
                    <span aria-hidden="true">⌄</span>
                </button>
            </div>
            {open && (
                <div id={menuId} className={styles.reviewProfileMultiMenu}>
                    <input ref={searchRef} aria-label={`Search ${label.toLowerCase()}`}
                        type="search" value={search} onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search options..." />
                    <div className={styles.reviewProfileMultiOptions} role="group" aria-label={label}>
                        {visible.map((option) => (
                            <label className={styles.reviewProfileMultiOption} key={option.value}>
                                <input type="checkbox" checked={selected.includes(option.value)}
                                    onChange={() => toggle(option.value)} />
                                <span>{option.label}{option.description &&
                                    <small>{option.description}</small>}</span>
                            </label>
                        ))}
                        {!visible.length && <p className={styles.hint}>No matching options</p>}
                    </div>
                </div>
            )}
            {selected.map((value) => <input type="hidden" name={name} value={value} key={value} />)}
        </div>
    );
}
