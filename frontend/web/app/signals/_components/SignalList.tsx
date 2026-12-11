import type { ReactNode } from 'react';

import { EmptyState } from '../../_components/EmptyState';
import { SignalCard, type CatalogSignal } from './SignalCard';
import { signalsPageContent as copy } from '../../../content/signals.content';
import styles from '../signals.module.css';

type SignalListProps = {
    selectionName: string;
    signals: readonly CatalogSignal[];
    backQuery: string;
    isPending: boolean;
    isError: boolean;
    isSuccess: boolean;
    errorMessage?: string;
    onRetry: () => void;
    pagination: ReactNode;
    showPagination: boolean;
    canAddToSet?: boolean;
};

/** Presents loading/error/empty states, signal cards and optional paging controls. */
export function SignalList({
    selectionName,
    signals,
    backQuery,
    isPending,
    isError,
    isSuccess,
    errorMessage,
    onRetry,
    pagination,
    showPagination,
    canAddToSet = false,
}: SignalListProps) {
    return (
        <section className={styles.results} aria-label={selectionName + ' signals'}>
            {isPending && (
                <div className={styles.state} role="status">
                    {copy.catalog.listLoading}
                </div>
            )}
            {isError && (
                <div className={styles.state} role="alert">
                    <strong>{copy.catalog.listError}</strong>
                    <p>{errorMessage}</p>
                    <button type="button" onClick={onRetry}>
                        {copy.catalog.retry}
                    </button>
                </div>
            )}
            {isSuccess && signals.length === 0 && <EmptyState message={copy.catalog.listEmpty} />}
            {isSuccess && signals.length > 0 && (
                <>
                    <div className={styles.signalList}>
                        {signals.map((signal) => (
                            <SignalCard
                                key={signal.id}
                                signal={signal}
                                backQuery={backQuery}
                                canAddToSet={canAddToSet}
                            />
                        ))}
                    </div>
                </>
            )}
            <div className={styles.paginationSlot} aria-hidden={!showPagination} inert={!showPagination}>
                {pagination}
            </div>
        </section>
    );
}
