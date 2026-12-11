'use client';

import { useCallback, useEffect, useId, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react';
import { safeDisplayNamePattern, signalConstraints, type TechnologyFacetKey } from '@iron-bro/db/safe';
import { ReviewProfileTechnologyOptions_Output_Schema } from '@iron-bro/contracts/api';
import { FieldLabelHeader } from '../../_components/FieldLabelHeader';
import { Loader } from '../../_components/Loader';
import styles from '../reviews.module.css';

import type { MultiSelectOption } from './ReviewProfileStaticMultiSelect';
type Lookup = { query: string; options: MultiSelectOption[]; error: boolean };

const normalized = (value: string) => value.trim().toLowerCase();
const exclusive = (value: string, supportsWithheld: boolean) =>
    normalized(value) === 'agnostic' || (supportsWithheld && normalized(value) === 'withheld');

/**
 * Reusable searchable multiselect. The default static mode retains existing
 * enum/set selection. Async-creatable mode adds server suggestions and free text.
 * Hidden values are always submitted, even when the directory is unavailable.
 */
export function ReviewProfileTechnologyMultiSelect({
    name,
    label,
    options = [],
    initialValues = [],
    placeholder = 'Any',
    disabled = false,
    maxSelected,
    mode = 'static',
    facet,
}: {
    name: string;
    label: string;
    options?: readonly MultiSelectOption[];
    initialValues?: readonly string[] | 'withheld';
    placeholder?: string;
    disabled?: boolean;
    maxSelected?: number;
    mode?: 'static' | 'async-creatable';
    facet?: TechnologyFacetKey;
}) {
    const creatable = mode === 'async-creatable';
    const [selected, setSelected] = useState<string[]>(() => {
        const values = initialValues === 'withheld' ? ['withheld'] : initialValues;
        return values.filter((value, index) =>
            values.findIndex((other) => normalized(other) === normalized(value)) === index,
        );
    });
    const [open, setOpen] = useState(false);
    const [pinned, setPinned] = useState(false);
    const [search, setSearch] = useState('');
    const [lookup, setLookup] = useState<Lookup>({ query: '', options: [], error: false });
    const cache = useRef(new Map<string, MultiSelectOption[]>());
    const root = useRef<HTMLDivElement>(null);
    const searchRef = useRef<HTMLInputElement>(null);
    // Escape may return focus from a suggestion checkbox. Do not reopen the
    // inline picker as a side effect of that programmatic focus.
    const suppressNextFocusOpen = useRef(false);
    // Pin is a menu-local preference: every dismissal resets it.
    const dismissMenu = useCallback(() => {
        setOpen(false);
        setPinned(false);
    }, []);
    const menuId = useId();
    const atLimit = maxSelected !== undefined && selected.length >= maxSelected;
    const needle = normalized(search);
    const currentLookup = lookup.query === needle;
    const remote = creatable && needle.length >= 3 && currentLookup ? lookup.options : [];
    const reserved: MultiSelectOption[] = creatable
        ? [...(facet ? [{ value: 'withheld', label: 'Withheld (do not disclose)' }] : []),
            ...(facet === 'languages' || facet === 'frameworks' || name === 'architectureStyles'
                ? [{ value: 'agnostic', label: 'Agnostic' }] : [])]
        : [];
    const available = creatable ? [...reserved, ...options, ...remote] : [...options];
    const uniqueOptions = available.filter((option, index, all) =>
        all.findIndex((item) => normalized(item.value) === normalized(option.value)) === index,
    );
    const visible = uniqueOptions.filter((option) =>
        (option.label + ' ' + (option.description ?? '')).toLowerCase().includes(needle),
    );
    const validText = Boolean(search.trim()) && search.trim().length <= 128 &&
        safeDisplayNamePattern.test(search.trim()) && (Boolean(facet) || needle !== 'withheld');
    // Use the latest received options and the DB's existing suggested spellings
    // for exact canonicalization even if Enter precedes the next HTTP response.
    const canonical = creatable && facet
        ? signalConstraints[facet].items.suggestedValues.find((value) => normalized(value) === needle)
        : undefined;
    const knownMatch = uniqueOptions.find((option) => normalized(option.value) === needle) ??
        (creatable ? lookup.options.find((option) => normalized(option.value) === needle) : undefined) ??
        (canonical ? { value: canonical, label: canonical } : undefined);
    const existingMatch = selected.find((value) => normalized(value) === needle);
    const canCreate = creatable && validText && !knownMatch && !existingMatch && (!atLimit || exclusive(search, Boolean(facet)));

    // Per-component bounded query cache, 300ms debounce and cancellation on
    // query changes, dropdown close or unmount. Old responses cannot replace new.
    useEffect(() => {
        if (!open || !creatable || !facet || needle.length < 3) return;
        const controller = new AbortController();
        const cached = cache.current.get(needle);
        const timer = setTimeout(async () => {
            if (cached) {
                setLookup({ query: needle, options: cached, error: false });
                return;
            }
            try {
                const params = new URLSearchParams({ facet, query: search.trim() });
                const response = await fetch('/api/reviews/technology-options?' + params, {
                    signal: controller.signal,
                    cache: 'no-store',
                });
                if (!response.ok) throw new Error('Suggestion request failed');
                const parsed = ReviewProfileTechnologyOptions_Output_Schema.parse(await response.json());
                if (controller.signal.aborted) return;
                const next = parsed.options.map((value) => ({ value, label: value }));
                if (cache.current.size >= 50) cache.current.delete(cache.current.keys().next().value!);
                cache.current.set(needle, next);
                setLookup({ query: needle, options: next, error: false });
            } catch {
                if (!controller.signal.aborted) setLookup({ query: needle, options: [], error: true });
            }
        }, cached ? 0 : 300);
        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [open, creatable, facet, needle, search]);

    const toggle = (value: string) => setSelected((previous) => {
        if (previous.includes(value)) return previous.filter((item) => item !== value);
        if (maxSelected !== undefined && previous.length >= maxSelected && !(creatable && exclusive(value, Boolean(facet)))) return previous;
        if (!creatable) return [...previous, value];
        if (exclusive(value, Boolean(facet))) return [value];
        return [...previous.filter((item) => !exclusive(item, Boolean(facet))), value];
    });
    const add = useCallback((input: string) => {
        const value = input.trim();
        if (!value || value.length > 128 || !safeDisplayNamePattern.test(value) ||
            (!facet && normalized(value) === 'withheld')) return;
        setSelected((previous) => {
            const duplicate = previous.find((item) => normalized(item) === normalized(value));
            if (duplicate || (maxSelected !== undefined && previous.length >= maxSelected && !exclusive(value, Boolean(facet)))) return previous;
            if (exclusive(value, Boolean(facet))) return [normalized(value)];
            return [...previous.filter((item) => !exclusive(item, Boolean(facet))), value];
        });
        setSearch('');
    }, [maxSelected, facet]);
    const canonicalMatch = knownMatch?.value;
    const commitSearch = useCallback(() => {
        if (!creatable || !search.trim()) return;
        add(canonicalMatch ?? existingMatch ?? search);
    }, [creatable, search, canonicalMatch, existingMatch, add]);

    useEffect(() => {
        if (open && !disabled) searchRef.current?.focus();
    }, [open, disabled]);

    useEffect(() => {
        if (!open || disabled) return;
        const closeOutside = (event: PointerEvent) => {
            if (event.target instanceof Node && !root.current?.contains(event.target)) {
                commitSearch();
                dismissMenu();
            }
        };
        const closeEscape = (event: globalThis.KeyboardEvent) => {
            if (event.key !== 'Escape') return;
            event.preventDefault();
            setSearch('');
            dismissMenu();
            if (creatable) {
                if (searchRef.current && document.activeElement !== searchRef.current) {
                    suppressNextFocusOpen.current = true;
                    searchRef.current.focus();
                }
            } else {
                root.current?.querySelector<HTMLButtonElement>('[aria-expanded]')?.focus();
            }
        };
        document.addEventListener('pointerdown', closeOutside);
        document.addEventListener('keydown', closeEscape);
        return () => {
            document.removeEventListener('pointerdown', closeOutside);
            document.removeEventListener('keydown', closeEscape);
        };
    }, [open, disabled, commitSearch, creatable, dismissMenu]);

    const selectFromSearch = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key !== 'Enter') return;
        event.preventDefault(); // Do not submit the Review Profile form.
        if (creatable) {
            if (!search.trim()) return;
            commitSearch(); // Enter creates free text unless an exact suggestion exists.
            if (!pinned) dismissMenu();
            return;
        }
        const first = visible.find((option) => selected.includes(option.value) || !atLimit);
        if (first) toggle(first.value);
    };
    const closeOnBlur = (event: FocusEvent<HTMLDivElement>) => {
        // relatedTarget=null also occurs when clicking a non-focusable option
        // label. Outside pointerdown covers that case without swallowing clicks.
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget as Node)) {
            commitSearch();
            dismissMenu();
        }
    };
    const toggleMenu = () => {
        if (disabled) return;
        if (open) {
            commitSearch();
            dismissMenu();
        } else {
            setOpen(true);
        }
        setSearch('');
    };
    const labels = new Map([...options, ...remote, ...reserved].map((option) => [option.value, option.label]));

    return (
        <div className={styles.field + ' ' + styles.reviewProfileMultiField} ref={root} onBlur={closeOnBlur}>
            <span>
                <FieldLabelHeader label={label} showCounter current={selected.length}
                    maximum={maxSelected ?? options.length} invalid={maxSelected !== undefined && selected.length > maxSelected} />
            </span>
            <div className={styles.reviewProfileMultiControl}
                data-creatable="true"
                data-testid={'review-profile-control-' + name}
                onClick={(event) => {
                    if ((event.target as HTMLElement).closest('button')) return;
                    if (creatable) searchRef.current?.focus();
                    else toggleMenu();
                }}>
                <div className={styles.reviewProfileChips} aria-label={'Selected ' + label.toLowerCase()}>
                    {selected.map((value) => (
                        <span className={styles.reviewProfileChip} key={value}>
                            <span>{labels.get(value) ?? value}</span>
                            <span className={styles.reviewProfileChipDivider} aria-hidden="true" />
                            <button type="button" disabled={disabled}
                                onClick={(event) => {
                                    event.stopPropagation();
                                    toggle(value);
                                    if (event.detail === 0) {
                                        requestAnimationFrame(() => {
                                            if (creatable) searchRef.current?.focus();
                                            else root.current?.querySelector<HTMLButtonElement>('[aria-expanded]')?.focus();
                                        });
                                    }
                                }}
                                aria-label={'Remove ' + (labels.get(value) ?? value) + ' from ' + label} title="Remove">
                                ×
                            </button>
                        </span>
                    ))}
                </div>
                {creatable ? (
                    <input
                        ref={searchRef}
                        className={styles.reviewProfileMultiInlineInput}
                        aria-label={'Search ' + label.toLowerCase()}
                        aria-expanded={open}
                        aria-controls={open ? menuId : undefined}
                        aria-autocomplete="list"
                        type="search"
                        autoComplete="off"
                        disabled={disabled}
                        maxLength={128}
                        value={search}
                        placeholder={selected.length ? 'Add another…' : 'Type to search or add…'}
                        onFocus={() => {
                            if (suppressNextFocusOpen.current) {
                                suppressNextFocusOpen.current = false;
                            } else {
                                setOpen(true);
                            }
                        }}
                        onChange={(event) => {
                            setSearch(event.target.value);
                            setOpen(true);
                        }}
                        onClick={() => setOpen(true)}
                        onKeyDown={selectFromSearch}
                    />
                ) : (
                    <button className={styles.reviewProfileMultiToggle} type="button"
                        aria-label={label}
                        aria-expanded={open} aria-controls={open ? menuId : undefined}
                        disabled={disabled} onClick={toggleMenu}>
                        {selected.length ? 'Add more' : placeholder}
                        <span aria-hidden="true">⌄</span>
                    </button>
                )}
            </div>
            {open && !disabled && (
                <div id={menuId} className={styles.reviewProfileMultiMenu + ' ' + styles.reviewProfileTechnologyMenu}>
                    {!creatable && (
                        <input ref={searchRef} aria-label={'Search ' + label.toLowerCase()}
                            type="search" value={search}
                            onKeyDown={selectFromSearch} onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search options..." />
                    )}
                    <div className={styles.reviewProfileMultiOptions} role="group" aria-label={label}>
                        {visible.map((option) => (
                            <label className={styles.reviewProfileMultiOption} key={option.value}
                                data-testid={'review-profile-option-' + name + '-' + option.value}>
                                <input type="checkbox" checked={selected.some((value) => normalized(value) === normalized(option.value))}
                                    disabled={atLimit && !exclusive(option.value, Boolean(facet)) && !selected.some((value) => normalized(value) === normalized(option.value))}
                                    onChange={() => {
                                        const existing = selected.find((value) => normalized(value) === normalized(option.value));
                                        toggle(existing ?? option.value);
                                        if (creatable) {
                                            setSearch('');
                                            if (!pinned) dismissMenu();
                                            if (document.activeElement !== searchRef.current) {
                                                if (!pinned) suppressNextFocusOpen.current = true;
                                                searchRef.current?.focus();
                                            }
                                        }
                                    }} />
                                <span>{option.label}{option.description && <small>{option.description}</small>}</span>
                            </label>
                        ))}
                        {canCreate && (
                            <button type="button" className={styles.reviewProfileMultiCreate}
                                onClick={() => {
                                    add(search);
                                    if (!pinned) dismissMenu();
                                    if (document.activeElement !== searchRef.current) {
                                        if (!pinned) suppressNextFocusOpen.current = true;
                                        searchRef.current?.focus();
                                    }
                                }}
                                aria-label={'Create ' + search.trim()}>
                                Create &quot;{search.trim()}&quot;
                            </button>
                        )}
                        {creatable && facet && needle.length > 0 && needle.length < 3 &&
                            <p className={styles.hint}>Type 3 characters for suggestions, or press Enter to add.</p>}
                        {creatable && facet && needle.length >= 3 && !currentLookup &&
                            <div className={styles.reviewProfileMultiSearching} role="status"
                                aria-label="Searching technologies" aria-live="polite">
                                <Loader size={28} aria-hidden="true" />
                            </div>}
                        {creatable && facet && needle.length >= 3 && currentLookup && lookup.error &&
                            <p className={styles.hint} role="status">Suggestions unavailable. You can still add your value.</p>}
                        {!visible.length && !canCreate && (!creatable || !facet || (needle.length >= 3 && currentLookup)) &&
                            <p className={styles.hint}>No matching options</p>}
                    </div>
                    {creatable && (
                        <div className={styles.reviewProfileMultiFooter}>
                            <button type="button" className={styles.reviewProfileMultiPin}
                                aria-label="Keep suggestions open after selection"
                                aria-pressed={pinned}
                                title={pinned ? 'Unpin suggestions' : 'Pin suggestions open'}
                                onClick={() => setPinned((current) => !current)}>
                                <svg width="19" height="19" viewBox="0 0 24 24"
                                    fill={pinned ? 'currentColor' : 'none'}
                                    stroke="currentColor" strokeWidth="1.8"
                                    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <path d="M8 3h8l-1 6 3 3v2H6v-2l3-3-1-6Z" />
                                    <path d="M12 14v7" />
                                </svg>
                            </button>
                        </div>
                    )}
                </div>
            )}
            {selected.map((value) => <input type="hidden" name={name} value={value} key={value} />)}
        </div>
    );
}
