'use client';

import type { z } from 'zod';
import { signalConstraints, reviewBatchSizes, defaultReviewBatchSize } from '@iron-bro/db/safe';
import { GetReviewProfiles_Output_Schema, MULTI_SELECT_FILTER_THRESHOLD } from '@iron-bro/contracts/mcp';
import { categoryLabel, areaLabel } from '../../signals/_utils/categoryLabel';
import { saveReviewProfile } from '../actions';
import { Button } from '../../_components/Button';
import { ReviewProfileTextField, type ProfileTextFieldName } from './ReviewProfileTextField';
import { ReviewProfileMultiSelect } from './ReviewProfileMultiSelect';
import type { ReviewProfileSetOption } from '@iron-bro/contracts/api';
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
    setOptions = [],
    setOptionsAvailable = true,
}: {
    selected?: ReviewProfile;
    canEdit: boolean;
    onTextValidityChange?: (field: ProfileTextFieldName, valid: boolean) => void;
    setOptions?: readonly ReviewProfileSetOption[];
    setOptionsAvailable?: boolean;
}) {
    const config = selected?.config;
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
                        <div className={styles.reviewProfileFields}>
                            <ReviewProfileMultiSelect
                                key={`categories-${selected?.id ?? 'new'}`}
                                name="categories"
                                maxSelected={MULTI_SELECT_FILTER_THRESHOLD}
                                label="Problem categories"
                                placeholder="Any category"
                                initialValues={config?.categories}
                                options={signalConstraints.category.enum.map((cat) => ({ value: cat, label: categoryLabel(cat) }))}
                            />
                            <ReviewProfileMultiSelect
                                key={`areas-${selected?.id ?? 'new'}`}
                                name="areas"
                                maxSelected={MULTI_SELECT_FILTER_THRESHOLD}
                                label="Review areas"
                                placeholder="Any area"
                                initialValues={config?.areas}
                                options={signalConstraints.areas.items.enum.map((area) => ({ value: area, label: areaLabel(area) }))}
                            />
                            <ReviewProfileMultiSelect
                                key={`setIds-${selected?.id ?? 'new'}`}
                                name="setIds"
                                disabled={!setOptionsAvailable}
                                maxSelected={MULTI_SELECT_FILTER_THRESHOLD}
                                label="Signal Sets"
                                placeholder="Any Signal Set"
                                initialValues={config?.setIds}
                                options={setOptions.map((set) => ({
                                    value: set.id,
                                    label: set.name,
                                    description: set.source === 'private' ? 'Your private set' : 'Curated public set',
                                }))}
                            />
                            <ReviewProfileMultiSelect
                                key={`architectureStyles-${selected?.id ?? 'new'}`}
                                name="architectureStyles"
                                label="Architecture styles"
                                mode="async-creatable"
                                options={signalConstraints.architectureStyles.items.suggestedValues.map((style) => ({
                                    value: style,
                                    label: style,
                                }))}
                                maxSelected={MULTI_SELECT_FILTER_THRESHOLD}
                                initialValues={config?.architectureStyles}
                                placeholder="Any architecture style"
                            />
                        </div>
                        <section className={styles.reviewProfileSection} aria-labelledby="technology-context-heading">
                            <h2 id="technology-context-heading">Technology context</h2>
                            <div className={styles.reviewProfileFields}>
                                {facets.map(({ key, label }) => (
                                    <ReviewProfileMultiSelect
                                        key={key + '-' + (selected?.id ?? 'new')}
                                        name={key}
                                        facet={key}
                                        label={label}
                                        mode="async-creatable"
                                        maxSelected={MULTI_SELECT_FILTER_THRESHOLD}
                                        placeholder="Any technology"
                                        initialValues={config?.projectContext?.[key]}
                                    />
                                ))}
                            </div>
                        </section>
                        <section className={styles.reviewProfileSection} aria-labelledby="signal-sampling-heading">
                            <h2 id="signal-sampling-heading">Signal sampling</h2>
                            <div className={styles.reviewProfileFields}>
                                <ReviewProfileMultiSelect
                                    key={`defaultMode-${selected?.id ?? 'new'}`}
                                    name="defaultMode"
                                    label="Default sampling strategy"
                                    selectionMode="single"
                                    initialValues={[config?.defaultMode ?? '']}
                                    placeholder="Unspecified"
                                    options={[
                                        { value: '', label: 'Unspecified' },
                                        ...(['random', 'balanced', 'unexplored', 'regression'] as const)
                                            .map((mode) => ({ value: mode, label: mode })),
                                    ]}
                                />
                                <ReviewProfileMultiSelect
                                    key={`defaultBatchSize-${selected?.id ?? 'new'}`}
                                    name="defaultBatchSize"
                                    label="Default batch size"
                                    selectionMode="single"
                                    initialValues={[String(config?.defaultBatchSize ?? defaultReviewBatchSize)]}
                                    options={reviewBatchSizes.map((size) => ({
                                        value: String(size),
                                        label: `${size} signals`,
                                    }))}
                                />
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
