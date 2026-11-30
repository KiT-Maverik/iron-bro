import { globalLocale } from '@constants';

const locale = {
    presets: {
        confirmation: {
            content: 'Please confirm this action.',
            title: 'Confirmation',
        },
        continueDraft: {
            content: globalLocale.presets.continueDraft.content,
            title: globalLocale.presets.continueDraft.title,
        },
    },
} as const;

export default locale;
