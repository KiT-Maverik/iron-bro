/** Shared, complete structural fields for an independently authored use case. */
export type UseCase = {
    id: string;
    index: string;
    requiresPremium: boolean;
    title: string;
    hook: string;
    challenge: string;
    approach: string;
    value: string;
    availability?: 'planned';
};
