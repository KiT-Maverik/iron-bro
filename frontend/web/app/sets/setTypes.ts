import { signalSetTypeValues } from '@iron-bro/contracts/api';
import type { ListSignalSets_Input, SignalSetType } from '@iron-bro/contracts/api';

/** Display labels are UI-only; values come from the shared DB contract. */
const labels: Record<SignalSetType, string> = {
    'ai-providers': 'AI Providers',
    'big-tech': 'Big Tech',
    book: 'Books',
    community: 'Community',
    dynamic: 'Dynamic',
    faang: 'FAANG',
    legend: 'Legends',
    other: 'Other',
    standard: 'Standards',
};
export const SIGNAL_SET_TYPES = signalSetTypeValues.map((value) => ({ value, label: labels[value] }));
export type { SignalSetType };
export type SignalSetSortBy = NonNullable<ListSignalSets_Input['sortBy']>;
export type SignalSetSortOrder = NonNullable<ListSignalSets_Input['sortOrder']>;
export type SignalSetDirectoryFilters = Pick<
    ListSignalSets_Input,
    | 'type'
    | 'category'
    | 'area'
    | 'architectureStyles'
    | 'languages'
    | 'frameworks'
    | 'runtimes'
    | 'ecosystems'
    | 'tools'
    | 'agentEnvironments'
    | 'sortBy'
    | 'sortOrder'
>;
