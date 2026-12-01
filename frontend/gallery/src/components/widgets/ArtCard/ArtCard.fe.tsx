import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { useLikeArt, useUnlikeArt } from '@iron-bro/api-hooks';
import type { Art_GenericResponsePayload } from '@iron-bro/contracts';
import clsx from 'clsx';
import NextLink from 'next/link';
import type { MouseEvent } from 'react';

import styles from './ArtCard.module.css';

export type ArtCardProps = Pick<Art_GenericResponsePayload, 'description' | 'previewUrl' | 'style' | 'tags' | 'title'> & {
    artId: Art_GenericResponsePayload['id'];
    href?: string;
    isLikedByCurrentUser: boolean;
    likesCount: number;
};

export const ArtCard = ({
    artId,
    description,
    href,
    isLikedByCurrentUser,
    likesCount,
    previewUrl,
    style,
    tags,
    title,
}: ArtCardProps) => {
    const { likeArt } = useLikeArt();
    const { unlikeArt } = useUnlikeArt();
    const isMutating = likeArt.isPending || unlikeArt.isPending;

    const handleLikeClick = (event: MouseEvent<HTMLButtonElement>) => {
        event.preventDefault();
        event.stopPropagation();

        if (isMutating) {
            return;
        }

        if (isLikedByCurrentUser) {
            unlikeArt.mutate(artId);
            return;
        }

        likeArt.mutate(artId);
    };

    return (
        <Card className={styles.card}>
            <div className={styles.mediaWrap}>
                <NextLink className={styles.mediaLink} href={href ?? `/art/${artId}`}>
                    <CardMedia className={styles.media} component="img" image={previewUrl} alt={title} />
                </NextLink>
                <div className={styles.likeCluster}>
                    <IconButton
                        aria-label={isLikedByCurrentUser ? 'Unlike art' : 'Like art'}
                        className={clsx(styles.likeButton, isLikedByCurrentUser && styles.likeButtonActive)}
                        disabled={isMutating}
                        onClick={handleLikeClick}
                        onMouseDown={(event) => event.stopPropagation()}
                        size="large"
                    >
                        {isLikedByCurrentUser ? (
                            <FavoriteIcon className={styles.likeIconFilled} fontSize="medium" />
                        ) : (
                            <FavoriteBorderIcon className={styles.likeIconOutline} fontSize="medium" />
                        )}
                    </IconButton>
                    <Typography className={styles.likeCount} component="span" variant="caption">
                        {likesCount}
                    </Typography>
                </div>
            </div>
            <CardActionArea className={styles.contentAction} component={NextLink} href={href ?? `/art/${artId}`}>
                <CardContent>
                    <div className={styles.content}>
                        <div className={styles.header}>
                            <Typography variant="h6" component="h2">
                                {title}
                            </Typography>
                        </div>
                        <Typography className={styles.description} variant="body2">
                            {description}
                        </Typography>
                        <div className={styles.chipList}>
                            {style.map((styleName) => (
                                <Chip key={styleName} label={styleName} size="small" variant="outlined" />
                            ))}
                        </div>
                        <div className={styles.chipList}>
                            {tags.map((tag) => (
                                <Chip key={tag} label={`#${tag}`} size="small" />
                            ))}
                        </div>
                    </div>
                </CardContent>
            </CardActionArea>
        </Card>
    );
};
