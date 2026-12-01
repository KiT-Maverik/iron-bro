'use client';
import { AppBar, Box, Button, Toolbar, Typography } from '@mui/material';
import { useAuthAccessToken } from '@iron-bro/api-hooks';
import { useModal } from '../../contexts';
import { ChangePasswordModal } from './ChangePasswordModal.fe';
import { SigninModal } from './SigninModal.fe';
type AppShellProps = {
    children: React.ReactNode;
};
export function AppShell({ children }: AppShellProps): JSX.Element {
    const { showModal } = useModal();
    const accessToken = useAuthAccessToken();
    const handleLoginClick = () => {
        showModal.custom({
            content: {
                content: <SigninModal />,
                title: 'Sign in',
            },
        });
    };

    const handleChangePasswordClick = () => {
        showModal.custom({
            content: {
                content: <ChangePasswordModal />,
                title: 'Change password',
            },
        });
    };

    return (
        <Box sx={{ bgcolor: 'background.default', minHeight: '100vh' }}>
            <AppBar position="static">
                <Toolbar>
                    <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
                        Art Gallery
                    </Typography>
                    {accessToken ? (
                        <Button color="inherit" onClick={handleChangePasswordClick}>
                            Change Password
                        </Button>
                    ) : null}
                    <Button color="inherit" onClick={handleLoginClick}>
                        Login
                    </Button>
                </Toolbar>
            </AppBar>
            {children}
        </Box>
    );
}
