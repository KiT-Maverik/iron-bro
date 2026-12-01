'use client';

import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CardMedia from '@mui/material/CardMedia';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import {
    useGetArt as useGetArtById,
    useLikeArt,
    useListArtProducts as useGetProducts,
    useUnlikeArt,
} from '@iron-bro/api-hooks';
import NextLink from 'next/link';
import { use } from 'react';

import { ProductCard } from '@widgets';

import styles from './ArtDetailsPage.module.css';

type ArtDetailsPageProps = {
    params: Promise<{
        artId: string;
    }>;
};

export default function ArtDetailsPage({ params }: ArtDetailsPageProps): JSX.Element {
    const { artId } = use(params);
    const { art, getArt: getArtById } = useGetArtById(artId);
    const { getProducts, products } = useGetProducts(artId, {
        enabled: getArtById.isSuccess,
    });
    const { likeArt } = useLikeArt();
    const { unlikeArt } = useUnlikeArt();
    const isLikeMutating = likeArt.isPending || unlikeArt.isPending;
    const authorInitial = art?.author.displayName.charAt(0).toUpperCase();
    const ownerInitial = art?.owner.displayName.charAt(0).toUpperCase();

    if (getArtById.isLoading) {
        return (
            <main className={styles.page}>
                <div className={styles.container}>
                    <div className={styles.state}>
                        <CircularProgress />
                    </div>
                </div>
            </main>
        );
    }

    if (getArtById.isError || !art) {
        return (
            <main className={styles.page}>
                <div className={styles.container}>
                    <Button className={styles.backLink} component={NextLink} href="/" startIcon={<ArrowBackIcon />}>
                        Back to arts
                    </Button>
                    <div className={styles.state}>
                        <Typography color="error">Failed to load art.</Typography>
                    </div>
                </div>
            </main>
        );
    }

    const handleLikeToggle = () => {
        if (isLikeMutating) {
            return;
        }

        if (art.isLikedByCurrentUser) {
            unlikeArt.mutate(art.id);
            return;
        }

        likeArt.mutate(art.id);
    };

    return (
        <main className={styles.page}>
            <div className={styles.container}>
                <Button className={styles.backLink} component={NextLink} href="/" startIcon={<ArrowBackIcon />}>
                    Back to arts
                </Button>

                <section className={styles.hero}>
                    <div className={styles.artPanel}>
                        <CardMedia className={styles.artImage} component="img" image={art.previewUrl} alt={art.title} />
                    </div>

                    <div className={styles.info}>
                        <div className={styles.titleBlock}>
                            <Chip
                                color={art.published ? 'success' : 'default'}
                                label={art.published ? 'Published' : 'Draft'}
                                size="small"
                            />
                            <Box
                                sx={{
                                    alignItems: 'center',
                                    display: 'flex',
                                    gap: 1.5,
                                    justifyContent: 'space-between',
                                }}
                            >
                                <Typography component="h1" variant="h3">
                                    {art.title}
                                </Typography>
                                <Box sx={{ alignItems: 'center', display: 'inline-flex', gap: 1 }}>
                                    <IconButton
                                        aria-label={art.isLikedByCurrentUser ? 'Unlike art' : 'Like art'}
                                        disabled={isLikeMutating}
                                        onClick={handleLikeToggle}
                                        size="large"
                                    >
                                        {art.isLikedByCurrentUser ? (
                                            <FavoriteIcon color="error" />
                                        ) : (
                                            <FavoriteBorderIcon />
                                        )}
                                    </IconButton>
                                    <Typography variant="body2">{art.likesCount}</Typography>
                                </Box>
                            </Box>
                            <Typography className={styles.description} variant="body1">
                                {art.description}
                            </Typography>
                        </div>

                        <div className={styles.metaGrid}>
                            <div className={styles.metaItem}>
                                <Typography className={styles.metaLabel} variant="caption">
                                    Author
                                </Typography>
                                <Chip
                                    avatar={
                                        <Avatar alt={art.author.displayName} src={art.author.avatar ?? ''}>
                                            {authorInitial}
                                        </Avatar>
                                    }
                                    className={styles.userChip}
                                    clickable
                                    component={NextLink}
                                    href={`/user/${art.author.id}`}
                                    label={art.author.displayName}
                                    size="small"
                                    variant="outlined"
                                />
                            </div>
                            <div className={styles.metaItem}>
                                <Typography className={styles.metaLabel} variant="caption">
                                    Owner
                                </Typography>
                                <Chip
                                    avatar={
                                        <Avatar alt={art.owner.displayName} src={art.owner.avatar ?? ''}>
                                            {ownerInitial}
                                        </Avatar>
                                    }
                                    className={styles.userChip}
                                    clickable
                                    component={NextLink}
                                    href={`/user/${art.owner.id}`}
                                    label={art.owner.displayName}
                                    size="small"
                                    variant="outlined"
                                />
                            </div>
                            <div className={styles.metaItem}>
                                <Typography className={styles.metaLabel} variant="caption">
                                    Created
                                </Typography>
                                <Typography variant="body2">{new Date(art.createdAt).toDateString() ?? 'Unknown'}</Typography>
                            </div>
                            <div className={styles.metaItem}>
                                <Typography className={styles.metaLabel} variant="caption">
                                    Updated
                                </Typography>
                                <Typography variant="body2">{new Date(art.modifiedAt).toDateString() ?? 'Not modified'}</Typography>
                            </div>
                        </div>

                        <div className={styles.chipList}>
                            {art.style.map((styleName) => (
                                <Chip key={styleName} label={styleName} variant="outlined" />
                            ))}
                        </div>
                        <div className={styles.chipList}>
                            {art.tags.map((tag) => (
                                <Chip key={tag} label={`#${tag}`} />
                            ))}
                        </div>
                    </div>
                </section>

                <section className={styles.products}>
                    <Typography className={styles.productsHeader} variant="h4" component="h2">
                        Products
                    </Typography>

                    {getProducts.isLoading ? <CircularProgress /> : null}
                    {getProducts.isError ? <Typography color="error">Failed to load products.</Typography> : null}
                    {!getProducts.isLoading && !getProducts.isError && products.length === 0 ? (
                        <Typography className={styles.description}>No products available for this art.</Typography>
                    ) : null}
                    {!getProducts.isLoading && !getProducts.isError && products.length > 0 ? (
                        <div className={styles.productsGrid}>
                            {products.map((product) => (
                                <ProductCard
                                    key={product.id}
                                    description={product.description}
                                    id={product.id}
                                    isLikedByCurrentUser={product.isLikedByCurrentUser}
                                    likesCount={product.likesCount}
                                    productType={product.productType}
                                    title={product.title}
                                />
                            ))}
                        </div>
                    ) : null}
                </section>
            </div>
        </main>
    );
}
