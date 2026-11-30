import { useCallback, useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';

import type { SortDirection } from '@art/db/safe/types';

import type { QueryKey } from '@types';
import { createSortParamsKey } from '@utils';

type SortParamsCache = {
    sortDirection?: SortDirection;
};

type UseOptimisticOperationsOptions = {
    onAddSuccess?: (entityName: string, position: 'start' | 'end') => void;
};

export const useOptimisticOperations = <
    Entity extends Record<string, unknown>,
    PrimaryKey extends keyof Entity & string,
>(
    queryKey: readonly [QueryKey, ...unknown[]],
    entityName: string,
    primaryKey: PrimaryKey,
    options: UseOptimisticOperationsOptions = {},
) => {
    const queryClient = useQueryClient();
    const { onAddSuccess } = options;
    const sortParamsCacheKey = useMemo(() => createSortParamsKey(queryKey), [queryKey]);

    const add = useCallback(
        (entity: Entity, showSuccessToast: boolean) => {
            const sortDirection =
                queryClient.getQueryData<SortParamsCache>(sortParamsCacheKey)?.sortDirection ?? 'DESC';
            const shouldInsertAtStart = sortDirection === 'DESC';

            queryClient.setQueryData<Entity[]>(queryKey, (currentEntities: Entity[] = []) =>
                shouldInsertAtStart ? [entity, ...currentEntities] : [...currentEntities, entity],
            );

            if (showSuccessToast && onAddSuccess) {
                onAddSuccess(entityName, shouldInsertAtStart ? 'start' : 'end');
            }
        },
        [entityName, queryClient, queryKey, onAddSuccess, sortParamsCacheKey],
    );

    const update = useCallback(
        (entity: Entity) => {
            queryClient.setQueryData<Entity[]>(queryKey, (currentEntities: Entity[] = []) =>
                currentEntities.map((currentEntity: Entity) =>
                    currentEntity[primaryKey] === entity[primaryKey] ? entity : currentEntity,
                ),
            );
        },
        [primaryKey, queryClient, queryKey],
    );

    const _delete = useCallback(
        (id: Entity[PrimaryKey]) => {
            queryClient.setQueryData<Entity[]>(queryKey, (currentEntities: Entity[] = []) =>
                currentEntities.filter((currentEntity: Entity) => currentEntity[primaryKey] !== id),
            );
        },
        [primaryKey, queryClient, queryKey],
    );

    const optimistic = { add, update, delete: _delete };

    return { optimistic };
};
