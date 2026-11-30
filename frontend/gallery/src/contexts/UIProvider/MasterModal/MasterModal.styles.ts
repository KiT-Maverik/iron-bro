import type { SxProps, Theme } from '@mui/material';

const actions: SxProps<Theme> = {
    display: 'flex',
    gap: 2,
    justifyContent: 'flex-end',
    mt: 2,
} as const;

const container: SxProps<Theme> = {
    bgcolor: 'background.paper',
    borderRadius: 2,
    boxShadow: 24,
    left: '50%',
    maxWidth: 560,
    minWidth: 360,
    p: 3,
    position: 'absolute',
    top: '50%',
    transform: 'translate(-50%, -50%)',
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
} as const;

const header: SxProps<Theme> = {
    alignItems: 'center',
    display: 'flex',
    justifyContent: 'space-between',
    mb: 1,
} as const;

const styles = {
    actions,
    container,
    header,
};

export default styles;
