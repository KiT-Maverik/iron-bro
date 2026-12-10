'use client';

import type { z } from 'zod';
import { signalConstraints, reviewBatchSizes, defaultReviewBatchSize } from '@iron-bro/db/safe';
import { GetReviewProfiles_Output_Schema } from '@iron-bro/contracts/mcp';
import { categoryLabel, areaLabel } from '../../signals/_utils/categoryLabel';
import { saveReviewProfile } from '../actions';
import { Button } from '../../_components/Button';
import { FieldLabelHeader } from '../../_components/FieldLabelHeader';
import { ReviewProfileTextField, type ProfileTextFieldName } from './ReviewProfileTextField';
import styles from '../reviews.module.css';

type ReviewProfile = z.output<typeof GetReviewProfiles_Output_Schema>['profiles'][number];
const facets = [
    { key: 'languages', label: 'Programming languages' },
    { key: 'frameworks', label: 'Frameworks' },
    { key: 'runtimes', label: 'Runtime environments' },
    { key: 'ecosystems', label: 'Technology ecosystems' },
    { key: 'tools', label: 'Development tools' },
    { key: 'agentEnvironments', label: 'AI agent environments' },
] as const;

/** Same editor for new profiles and revisions of existing saved profiles. */
export function ReviewProfileForm({
    selected,
    canEdit,
    onTextValidityChange,
}: {
    selected?: ReviewProfile;
    canEdit: boolean;
    onTextValidityChange?: (field: ProfileTextFieldName, valid: boolean) => void;
}) {
    const config = selected?.config;
    const arrayText = (v: string[] | 'withheld' | undefined) =>
        typeof v === 'string' ? v : (v ?? []).join(', ');
    return (
        <>
            {selected && <h2 className={styles.reviewProfileEditTitle}>Edit Review Profile</h2>}
                {!canEdit ? (
                    <p className={styles.warning}>
                        Creating or editing Review Profiles requires The High Ground. Saved profiles remain readable during the
                        24-hour Ainakin Slopwalker restriction.
                    </p>
                ) : (
                    <form id={selected ? undefined : "create-review-profile-form"} action={saveReviewProfile} className={`${styles.form} ${styles.reviewProfileForm}`}>
                        {selected && (
                            <>
                                <input type="hidden" name="profileId" value={selected.id} />
                                <input type="hidden" name="revision" value={selected.revision} />
                            </>
                        )}
                        <ReviewProfileTextField
                            key={`name-${selected?.id ?? 'new'}`}
                            field="name"
                            initialValue={selected?.name}
                            onValidityChange={onTextValidityChange}
                        />
                        <ReviewProfileTextField
                            key={`description-${selected?.id ?? 'new'}`}
                            field="description"
                            initialValue={selected?.description}
                            onValidityChange={onTextValidityChange}
                        />
                        <label className={styles.field}>
                            <FieldLabelHeader label="Problem category" />
                            <select name="category" defaultValue={config?.category ?? ''}>
                                <option value="">Inherit request choice / any</option>
                                {signalConstraints.category.enum.map((cat) => (
                                    <option key={cat} value={cat}>
                                        {categoryLabel(cat)}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label className={styles.field}>
                            <FieldLabelHeader label="Review area" />
                            <select name="area" defaultValue={config?.area ?? ''}>
                                <option value="">Any area</option>
                                {signalConstraints.areas.items.enum.map((area) => (
                                    <option key={area} value={area}>
                                        {areaLabel(area)}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label className={styles.field}>
                            <FieldLabelHeader label="Set ID (curated or owned private)" />
                            <input name="setId" maxLength={128} defaultValue={config?.setId ?? ''} />
                        </label>
                        <label className={styles.field}>
                            <FieldLabelHeader label="Architecture styles (comma-separated)" />
                            <input name="architectureStyles" defaultValue={arrayText(config?.architectureStyles)} />
                        </label>
                        <section className={styles.reviewProfileSection} aria-labelledby="technology-context-heading">
                            <h2 id="technology-context-heading">Technology context</h2>
                            <p className={styles.hint}>
                                Comma-separated values or exactly <code>withheld</code>. Empty facet means no saved
                                default.
                            </p>
                            <div className={styles.reviewProfileFields}>
                                {facets.map(({ key, label }) => (
                                    <label className={styles.field} key={key}>
                                        <FieldLabelHeader label={label} />
                                        <input name={key} defaultValue={arrayText(config?.projectContext?.[key])} />
                                    </label>
                                ))}
                            </div>
                        </section>
                        <section className={styles.reviewProfileSection} aria-labelledby="signal-sampling-heading">
                            <h2 id="signal-sampling-heading">Signal sampling</h2>
                            <div className={`${styles.reviewProfileFields} ${styles.reviewProfileSamplingFields}`}>
                                <label className={styles.field}>
                                    <FieldLabelHeader label="Default sampling strategy" />
                                    <select name="defaultMode" defaultValue={config?.defaultMode ?? ''}>
                                        <option value="">Unspecified</option>
                                        {['random', 'balanced', 'unexplored', 'regression'].map((mode) => (
                                            <option value={mode} key={mode}>
                                                {mode}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                                <label className={styles.field}>
                                    <FieldLabelHeader label="Default batch size" />
                                    <select name="defaultBatchSize" defaultValue={config?.defaultBatchSize ?? defaultReviewBatchSize}>
                                        {reviewBatchSizes.map((size) => (
                                            <option key={size} value={size}>
                                                {size} signals
                                            </option>
                                        ))}
                                    </select>
                                </label>
                            </div>
                        </section>
                        {selected && (
                            <Button type="submit" size="sm" className={styles.reviewProfileSubmit}>
                                Save revision
                            </Button>
                        )}
                    </form>
                )}
        </>
    );
}
