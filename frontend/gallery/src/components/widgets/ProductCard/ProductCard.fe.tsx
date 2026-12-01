import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { useLikeProduct, useUnlikeProduct } from '@iron-bro/api-hooks';
import type { Product_GenericResponsePayload } from '@iron-bro/contracts';
import type { MouseEvent } from 'react';

import styles from './ProductCard.module.css';

export type ProductCardProps = Pick<Product_GenericResponsePayload, 'description' | 'id' | 'productType' | 'title'> & {
    isLikedByCurrentUser: boolean;
    likesCount: number;
};

export const ProductCard = ({
    description,
    id,
    isLikedByCurrentUser,
    likesCount,
    productType,
    title,
}: ProductCardProps) => {
    const { likeProduct } = useLikeProduct();
    const { unlikeProduct } = useUnlikeProduct();
    const isMutating = likeProduct.isPending || unlikeProduct.isPending;

    const handleLikeClick = (event: MouseEvent<HTMLButtonElement>) => {
        event.preventDefault();
        event.stopPropagation();

        if (isMutating) {
            return;
        }

        if (isLikedByCurrentUser) {
            unlikeProduct.mutate(id);
            return;
        }

        likeProduct.mutate(id);
    };

    return (
        <Card className={styles.card}>
            <CardActionArea className={styles.actionArea}>
                <CardContent>
                    <div className={styles.content}>
                        <div className={styles.header}>
                            <Typography variant="h6" component="h3">
                                {title}
                            </Typography>
                            <div className={styles.headerMeta}>
                                <Chip label={productType} size="small" />
                                <div className={styles.likeCluster}>
                                    <IconButton
                                        aria-label={isLikedByCurrentUser ? 'Unlike product' : 'Like product'}
                                        className={styles.likeButton}
                                        disabled={isMutating}
                                        onClick={handleLikeClick}
                                        size="small"
                                    >
                                        {isLikedByCurrentUser ? (
                                            <FavoriteIcon className={styles.likeIconActive} fontSize="small" />
                                        ) : (
                                            <FavoriteBorderIcon fontSize="small" />
                                        )}
                                    </IconButton>
                                    <Typography component="span" variant="caption">
                                        {likesCount}
                                    </Typography>
                                </div>
                            </div>
                        </div>
                        <Typography className={styles.description} variant="body2">
                            {description}
                        </Typography>
                        <Typography className={styles.description} variant="caption">
                            {id}
                        </Typography>
                    </div>
                </CardContent>
            </CardActionArea>
        </Card>
    );
};
