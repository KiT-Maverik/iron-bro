export const globalLocale = {
    actions: {
        add: 'Add',
        assign: 'Assign',
        back: 'Back',
        cancel: 'Cancel',
        continueDraft: 'Continue draft',
        copy: 'Copy',
        create: 'Create',
        edit: 'Edit',
        next: 'Next',
        post: 'Post',
        remove: 'Remove',
        retry: 'Retry',
        save: 'Save',
        seeDetails: 'See Details',
        startOver: 'Start over',
        upload: 'Upload',
    },
    entity: {
        offer: 'offer',
        art: 'art',
        contract: 'contract',
        propositionNote: 'proposition note',
        proposition: 'proposition',
    },
    messages: {
        authRequiredNoRequest: 'Authentication required. Request was blocked before reaching API.',
        draft: {
            discarded: 'Draft discarded',
            restored: 'Draft restored',
        },
        somethingWentWrong: 'Something went wrong',
        validation: {
            isRequired: 'This field is required',
        },
    },
    operations: {
        addedToList: (entity: string) => `${entity} added to the list`,
        addedToTheEndOfTheList: (entity: string) => `${entity} added at the end of the list`,
    },
    presets: {
        continueDraft: {
            content: 'We found a saved draft. Do you want to continue editing it or start over?',
            title: 'Resume saved draft?',
        },
    },
    sorting: {
        newest: 'Newest',
        oldest: 'Oldest',
    },
    status: {
        active: 'Active',
        created: (e: string) => `${e} created`,
        deleted: (e: string) => `${e} deleted`,
        inactive: 'Inactive',
        modified: (e: string) => `${e} modified`,
        notAvailable: 'N/A',
        unknown: 'Unknown',
        no: 'No',
        yes: 'Yes',
    },
} as const;
