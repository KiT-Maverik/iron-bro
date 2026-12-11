'use client';

import { useCallback, useState } from 'react';
import { Button } from '../../../_components/Button';
import { ButtonLink } from '../../../_components/ButtonLink';
import { PageControls } from '../../../_components/PageControls';
import { ReviewProfileForm } from '../ReviewProfileForm';
import type { ReviewProfileSetOption } from '@iron-bro/contracts/api';
import type { ProfileTextFieldName } from '../ReviewProfileTextField';
import { ReviewProfilesHowTo } from '../ReviewProfilesHowTo';
import styles from '../../reviews.module.css';

/** Share the exact text-field validation state with the external form submit button. */
export function CreateReviewProfileEditor({ canEdit, saveError, setOptions, setOptionsAvailable }: {
    canEdit: boolean;
    saveError: boolean;
    setOptions: readonly ReviewProfileSetOption[];
    setOptionsAvailable: boolean;
}) {
    const [textValidity, setTextValidity] = useState({ name: false, description: true });
    const onTextValidityChange = useCallback((field: ProfileTextFieldName, valid: boolean) => {
        setTextValidity((previous) => previous[field] === valid ? previous : { ...previous, [field]: valid });
    }, []);
    const canCreate = canEdit && textValidity.name && textValidity.description;

    return (
        <>
            <PageControls
                right={
                    <>
                        <ButtonLink href="/reviews/profiles" size="sm" variant="secondary">
                            Back
                        </ButtonLink>
                        <ReviewProfilesHowTo />
                        {canEdit && (
                            <Button type="submit" form="create-review-profile-form" size="sm" disabled={!canCreate}>
                                Create profile
                            </Button>
                        )}
                    </>
                }
            />
            {saveError && (
                <p role="alert" className={styles.error}>
                    Could not save profile. Check field values and your current contribution access.
                </p>
            )}
            <ReviewProfileForm canEdit={canEdit} onTextValidityChange={onTextValidityChange}
                setOptions={setOptions} setOptionsAvailable={setOptionsAvailable} />
        </>
    );
}
