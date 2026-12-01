'use client';

import { Box, Button, CircularProgress, Container, Grid, Stack, Typography } from '@mui/material';
import { useListArts } from '@iron-bro/api-hooks';

import { ArtCard } from '@widgets';

export default function Home(): JSX.Element {
    const { arts, listArts } = useListArts();

    return (
        <Box>
            <Container maxWidth="lg" sx={{ py: 6 }}>
                <Stack spacing={4}>
                    <Typography variant="h4" component="h1">
                        Arts
                    </Typography>

                    {listArts.isLoading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                            <CircularProgress />
                        </Box>
                    ) : null}

                    {listArts.isError ? (
                        <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
                            <Typography color="error">Failed to load arts.</Typography>
                            <Button variant="outlined" onClick={() => void listArts.refetch()}>
                                Retry
                            </Button>
                        </Stack>
                    ) : null}

                    {!listArts.isLoading && !listArts.isError && arts.length === 0 ? (
                        <Typography color="text.secondary">No arts found.</Typography>
                    ) : null}

                    {!listArts.isLoading && !listArts.isError && arts.length > 0 ? (
                        <Grid container spacing={3}>
                            {arts.map((art) => (
                                <Grid key={art.id} size={{ xs: 12, sm: 6, md: 4 }}>
                                    <ArtCard
                                        artId={art.id}
                                        description={art.description}
                                        isLikedByCurrentUser={art.isLikedByCurrentUser}
                                        likesCount={art.likesCount}
                                        previewUrl={art.previewUrl}
                                        style={art.style}
                                        tags={art.tags}
                                        title={art.title}
                                    />
                                </Grid>
                            ))}
                        </Grid>
                    ) : null}
                </Stack>
            </Container>
        </Box>
    );
}
