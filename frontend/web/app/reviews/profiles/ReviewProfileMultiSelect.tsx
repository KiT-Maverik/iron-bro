'use client';

import type { ComponentProps } from 'react';
import { ReviewProfileStaticMultiSelect, type MultiSelectOption } from './ReviewProfileStaticMultiSelect';
import { ReviewProfileTechnologyMultiSelect } from './ReviewProfileTechnologyMultiSelect';

export type { MultiSelectOption };

type StaticSelectProps = ComponentProps<typeof ReviewProfileStaticMultiSelect> & {
    mode?: 'static';
    facet?: never;
};
type CreatableSelectProps = ComponentProps<typeof ReviewProfileTechnologyMultiSelect> & {
    mode: 'async-creatable';
};

/**
 * One public multiselect interface. Preserve the shared controlled/single-choice
 * catalog selector while using an inline-input creatable picker for technologies.
 */
export function ReviewProfileMultiSelect(props: StaticSelectProps | CreatableSelectProps) {
    if (props.mode === 'async-creatable')
        return <ReviewProfileTechnologyMultiSelect {...props} />;
    return <ReviewProfileStaticMultiSelect {...props} options={props.options ?? []} />;
}
