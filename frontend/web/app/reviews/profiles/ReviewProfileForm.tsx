import type { z } from 'zod';
import { signalConstraints } from '@iron-bro/db/safe';
import { GetReviewProfiles_Output_Schema, ReviewBatchSize_Schema } from '@iron-bro/contracts/mcp';
import { saveReviewProfile } from '../actions';
import { Button } from '../../_components/Button';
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
const batchSizes = ReviewBatchSize_Schema.options.map((option) => option.value);

/** Same editor for new profiles and revisions of existing saved profiles. */
export function ReviewProfileForm({ selected, canEdit }: { selected?: ReviewProfile; canEdit: boolean }) {
    const config = selected?.config;
    const arrayText = (v: string[] | 'withheld' | undefined) =>
        typeof v === 'string' ? v : (v ?? []).join(', ');
    return (
        <>
            {selected && <h2 className={styles.reviewProfileEditTitle}>Edit Review Profile</h2>}
            <p className={styles.reviewProfileIntro}>
                    Each field is optional except the profile name. Explicit scalar request values replace these
                    defaults, while array values XOR-toggle stored values. To keep a stored array entry, omit it from
                    the inline request.
                </p>
                {!canEdit ? (
                    <p className={styles.warning}>
                        Creating or editing Review Profiles requires The High Ground. Saved profiles remain readable during the
                        24-hour Ainakin Slopwalker restriction.
                    </p>
                ) : (
                    <form action={saveReviewProfile} className={`${styles.form} ${styles.reviewProfileForm}`}>
                        {selected && (
                            <>
                                <input type="hidden" name="profileId" value={selected.id} />
                                <input type="hidden" name="revision" value={selected.revision} />
                                {config?.defaultSize !== undefined && (
                                    <input type="hidden" name="defaultSize" value={config.defaultSize} />
                                )}
                            </>
                        )}
                        <label className={styles.field}>
                            Profile name
                            <input name="name" required maxLength={120} defaultValue={selected?.name ?? ''} />
                        </label>
                        <label className={styles.field}>
                            Description
                            <textarea name="description" maxLength={500} defaultValue={selected?.description ?? ''} />
                        </label>
                        <label className={styles.field}>
                            Problem category
                            <select name="category" defaultValue={config?.category ?? ''}>
                                <option value="">Inherit request choice / any</option>
                                {signalConstraints.category.enum.map((cat) => (
                                    <option key={cat} value={cat}>
                                        {cat}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label className={styles.field}>
                            Review area
                            <select name="area" defaultValue={config?.area ?? ''}>
                                <option value="">Any area</option>
                                {signalConstraints.areas.items.enum.map((area) => (
                                    <option key={area} value={area}>
                                        {area}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label className={styles.field}>
                            Set ID (curated or owned private)
                            <input name="setId" maxLength={128} defaultValue={config?.setId ?? ''} />
                        </label>
                        <label className={styles.field}>
                            Architecture styles (comma-separated)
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
                                        {label}
                                        <input name={key} defaultValue={arrayText(config?.projectContext?.[key])} />
                                    </label>
                                ))}
                            </div>
                        </section>
                        <section className={styles.reviewProfileSection} aria-labelledby="signal-sampling-heading">
                            <h2 id="signal-sampling-heading">Signal sampling</h2>
                            <div className={styles.reviewProfileFields}>
                                <label className={styles.field}>
                                    Default sampling strategy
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
                                    Default batch size
                                    <select name="defaultBatchSize" defaultValue={config?.defaultBatchSize ?? ''}>
                                        <option value="">Use review default (10)</option>
                                        {batchSizes.map((size) => (
                                            <option key={size} value={size}>
                                                {size} signals
                                            </option>
                                        ))}
                                    </select>
                                </label>
                            </div>
                        </section>
                        <Button type="submit" size="sm" className={styles.reviewProfileSubmit}>
                            {selected ? 'Save revision' : 'Create profile'}
                        </Button>
                    </form>
                )}
        </>
    );
}
