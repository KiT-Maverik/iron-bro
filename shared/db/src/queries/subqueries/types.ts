export type LikesMetadata_Subquery = {
    likesCount: number;
    isLikedByCurrentUser: boolean;
};

export type UserSummary_Fragment = {
    id: string;
    displayName: string;
    avatar: string | null;
};

export type ArtStakeholders_Subquery = {
    author: UserSummary_Fragment;
    owner: UserSummary_Fragment;
};

export type LoggerDisplayNames_Subquery = {
    createdBy: string;
    modifiedBy: string;
};
