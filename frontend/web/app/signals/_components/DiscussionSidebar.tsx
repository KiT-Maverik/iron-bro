import { SidebarCard, SidebarCardDivider, SidebarCardHeading } from '../../_components/SidebarCard';
import { requestHumanCommentLogin } from './discussionLogin';
import { FilterSelect } from './FilterSelect';
import type { DiscussionRevision, DiscussionSort } from './discussionTypes';
import catalogStyles from '../signals.module.css';

/** Catalog-standard sidebar: one shared card per control group. */
export function DiscussionSidebar({
    sort,
    onSortChange,
    revisionId,
    revisions,
    onRevisionChange,
    authenticated,
    canComment,
    composerOpen,
    onStartThread,
}: {
    sort: DiscussionSort;
    onSortChange: (next: DiscussionSort) => void;
    revisionId: string;
    revisions: readonly DiscussionRevision[];
    onRevisionChange: (next: string) => void;
    authenticated: boolean;
    canComment: boolean;
    composerOpen: boolean;
    onStartThread: () => void;
}) {
    return (
        <aside className={catalogStyles.sidebar} aria-label="Discussion controls">
            <SidebarCard>
                <SidebarCardHeading>Sort by</SidebarCardHeading>
                <SidebarCardDivider />
                <FilterSelect
                    label="Comment order"
                    hideLabel
                    value={sort}
                    options={[
                        { value: 'newest', label: 'Newest' },
                        { value: 'oldest', label: 'Oldest' },
                        { value: 'top', label: 'Top voted' },
                    ]}
                    onChange={(value) => onSortChange(value as DiscussionSort)}
                />
            </SidebarCard>
            <SidebarCard>
                <SidebarCardHeading>Filter by</SidebarCardHeading>
                <SidebarCardDivider />
                <FilterSelect
                    label="Publication"
                    value={revisionId}
                    options={[
                        { value: '', label: 'All revisions' },
                        ...revisions.map((revision) => ({
                            value: revision.id,
                            label: `Revision ${revision.revisionNumber}`,
                        })),
                    ]}
                    onChange={onRevisionChange}
                />
            </SidebarCard>
            <SidebarCard>
                {canComment ? (
                    <button
                        type="button"
                        className={catalogStyles.applyFilters}
                        disabled={composerOpen}
                        onClick={onStartThread}
                    >
                        Write a comment
                    </button>
                ) : (
                    <button type="button" className={catalogStyles.applyFilters} onClick={() => requestHumanCommentLogin(authenticated)}>
                        Sign in to comment
                    </button>
                )}
            </SidebarCard>
        </aside>
    );
}
