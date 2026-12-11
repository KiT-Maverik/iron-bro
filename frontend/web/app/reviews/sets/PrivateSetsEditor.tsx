'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { OwnedSignalSet, PaginationPageSize } from '@iron-bro/contracts/api';
import { Button } from '../../_components/Button';
import { EmptyState } from '../../_components/EmptyState';
import { PageControls } from '../../_components/PageControls';
import { SignalPagination } from '../../signals/_components/SignalPagination';
import { SignalSetCard } from '../../sets/SignalSetCard';
import { CreateSignalSetModal } from './CreateSignalSetModal';
import styles from '../reviews.module.css';
import catalogStyles from '../../signals/signals.module.css';

type Props = {
    sets: OwnedSignalSet[];
    totalCount: number;
    currentPage: number;
    pageSize: PaginationPageSize;
    canEditPrivate: boolean;
    error?: string;
};

export function PrivateSetsEditor({ sets, totalCount, currentPage, pageSize, canEditPrivate, error }: Props) {
    const router = useRouter();
    const [creating, setCreating] = useState(false);
    const totalPages = Math.ceil(totalCount / pageSize);
    const pageUrl = (page: number, size: number = pageSize) => `/reviews/sets?page=${page}&pageSize=${size}`;

    return (
        <>
            <PageControls
                right={
                    <Button size="sm" onClick={() => setCreating(true)}>
                        Create set
                    </Button>
                }
            />
            {error && (
                <p className={styles.error} role="alert">
                    {error === 'in-use' ? (
                        <>
                            This Signal Set is used by a Review Profile. Remove the link from{' '}
                            <Link href="/reviews/profiles">Review Profiles</Link> before deleting it.
                        </>
                    ) : (
                        'Operation failed. Check your current access and try again.'
                    )}
                </p>
            )}
            {totalCount === 0 ? (
                <EmptyState
                    message="No signal sets yet."
                    description="Signal sets group published engineering signals into reusable collections."
                />
            ) : (
                <section aria-label="Your signal sets">
                    <div className={catalogStyles.signalList}>
                        {sets.map((set) => (
                            <SignalSetCard
                                key={set.id}
                                set={set}
                                developmentPreviewEnabled={set.visibility === 'public'}
                                href={`/reviews/sets/${encodeURIComponent(set.id)}`}
                                visibility={set.visibility}
                            />
                        ))}
                    </div>
                    {totalPages > 1 && (
                        <SignalPagination
                            currentPage={currentPage}
                            totalPages={totalPages}
                            pageSize={pageSize}
                            hasNextPage={currentPage < totalPages}
                            isFetching={false}
                            ariaLabel="Your Signal Set pages"
                            pageSizeLabel="Signal Sets per page"
                            onPageChange={(page) => router.push(pageUrl(page))}
                            onPageSizeChange={(size) => router.push(pageUrl(1, size))}
                        />
                    )}
                </section>
            )}
            {creating && (
                <CreateSignalSetModal
                    canEditPrivate={canEditPrivate}
                    onClose={() => setCreating(false)}
                    onCreated={() => {
                        setCreating(false);
                        router.refresh();
                    }}
                />
            )}
        </>
    );
}
