'use client';

import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { Avatar, Box, Button, CircularProgress, Collapse, Container, Divider, Stack, Typography } from '@mui/material';
import { useGetUser } from '@iron-bro/api-hooks';
import NextLink from 'next/link';
import { use, useState } from 'react';

type UserDetailsPageProps = {
    params: Promise<{
        userId: string;
    }>;
};

export default function UserDetailsPage({ params }: UserDetailsPageProps): JSX.Element {
    const { userId } = use(params);
    const { getUser, user } = useGetUser(userId);
    const [isBioVisible, setIsBioVisible] = useState(false);
    const userInitial = user?.displayName.charAt(0).toUpperCase();
    const coverBackground = user?.coverImage
        ? `linear-gradient(180deg, rgba(15, 23, 42, 0.18) 0%, rgba(15, 23, 42, 0.62) 100%), url(${user.coverImage})`
        : 'linear-gradient(135deg, rgba(124, 58, 237, 0.95) 0%, rgba(14, 165, 233, 0.92) 48%, rgba(16, 185, 129, 0.88) 100%)';

    if (getUser.isLoading) {
        return (
            <Box>
                <Container maxWidth="md" sx={{ py: 6 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                        <CircularProgress />
                    </Box>
                </Container>
            </Box>
        );
    }

    if (getUser.isError || !user) {
        return (
            <Box>
                <Container maxWidth="md" sx={{ py: 6 }}>
                    <Stack spacing={3}>
                        <Button
                            component={NextLink}
                            href="/"
                            startIcon={<ArrowBackIcon />}
                            sx={{ alignSelf: 'flex-start' }}
                        >
                            Back
                        </Button>
                        <Typography color="error">Failed to load user.</Typography>
                    </Stack>
                </Container>
            </Box>
        );
    }

    return (
        <Box>
            <Container maxWidth="lg" sx={{ py: 6 }}>
                <Stack spacing={3}>
                    <Button
                        component={NextLink}
                        href="/"
                        startIcon={<ArrowBackIcon />}
                        sx={{ alignSelf: 'flex-start' }}
                    >
                        Back to arts
                    </Button>
                    <Box sx={{ overflow: 'hidden', borderRadius: 4, boxShadow: 4 }}>
                        <Box
                            sx={{
                                backgroundImage: coverBackground,
                                backgroundPosition: 'center',
                                backgroundSize: 'cover',
                                height: { md: 320, sm: 280, xs: 220 },
                            }}
                        />
                        <Box
                            sx={{
                                backgroundColor: 'background.paper',
                                position: 'relative',
                                pt: { sm: 10, xs: 9 },
                                px: { sm: 4, xs: 3 },
                                pb: { sm: 4, xs: 3 },
                            }}
                        >
                            <Avatar
                                alt={user.displayName}
                                src={user.avatar ?? ''}
                                sx={{
                                    border: '4px solid white',
                                    boxShadow: 3,
                                    height: { sm: 136, xs: 112 },
                                    left: { sm: 32, xs: 24 },
                                    position: 'absolute',
                                    top: 0,
                                    transform: 'translateY(-50%)',
                                    width: { sm: 136, xs: 112 },
                                }}
                            >
                                {userInitial}
                            </Avatar>
                            <Stack spacing={3}>
                                <Box
                                    sx={{
                                        alignItems: 'center',
                                        display: 'flex',
                                        minHeight: { sm: 76, xs: 64 },
                                        pl: { sm: '168px', xs: '132px' },
                                    }}
                                >
                                    <Typography component="h1" variant="h3">
                                        {user.displayName}
                                    </Typography>
                                </Box>
                                <Stack spacing={2}>
                                    <Divider
                                        onClick={() => setIsBioVisible((current) => !current)}
                                        role="button"
                                        sx={{
                                            color: 'text.secondary',
                                            cursor: 'pointer',
                                            transition: (theme) =>
                                                theme.transitions.create('color', {
                                                    duration: theme.transitions.duration.shorter,
                                                }),
                                            userSelect: 'none',
                                            '&:hover': {
                                                color: 'text.primary',
                                            },
                                        }}
                                    >
                                        Show Bio
                                    </Divider>
                                    <Collapse in={isBioVisible} timeout={320} unmountOnExit>
                                        <Typography color="text.secondary" sx={{ maxWidth: 820 }} variant="body1">
                                            {user.bio ?? 'No bio available.'}
                                        </Typography>
                                    </Collapse>
                                </Stack>
                            </Stack>
                        </Box>
                    </Box>
                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
                            width: '100%',
                        }}
                    >
                        <Button fullWidth variant="text">
                            Pins
                        </Button>
                        <Button fullWidth variant="text">
                            Favorites
                        </Button>
                        <Button fullWidth variant="text">
                            Arts
                        </Button>
                        <Button fullWidth variant="text">
                            Collections
                        </Button>
                        <Button fullWidth variant="text">
                            Sites
                        </Button>
                    </Box>
                </Stack>
            </Container>
        </Box>
    );
}
