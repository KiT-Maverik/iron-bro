import type { SxProps, Theme } from '@mui/material';

const button: SxProps<Theme> = {
    bgcolor: 'common.white',
    color: 'text.secondary',
    textTransform: 'none',
    '&:hover': {
        bgcolor: 'grey.100',
    },
};

const countdownTrack: SxProps<Theme> = {
    bgcolor: 'rgba(255, 255, 255, 0.35)',
    borderRadius: 999,
    height: 3,
    mt: 1,
    overflow: 'hidden',
    width: '100%',
};

const countdownFill: SxProps<Theme> = {
    '@keyframes toastCountdownShrink': {
        from: {
            transform: 'scaleX(1)',
        },
        to: {
            transform: 'scaleX(0)',
        },
    },
    bgcolor: 'common.white',
    height: '100%',
    transformOrigin: 'left',
    width: '100%',
};

const styles = {
    button,
    countdownFill,
    countdownTrack,
};

export default styles;
