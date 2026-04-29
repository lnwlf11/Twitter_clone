export interface User {
    id: number;
    username: string;
    email: string;
    password: string;
    full_name: string;
    bio: string | null;
    profile_picture: string;
    cover_image: string;
    timezone: string;
    email_verified: boolean;
    created_at: Date;
    updated_at: Date;
}

export interface Tweet {
    id: number;
    user_id: number;
    content: string;
    image: string | null;
    like_count: number;
    comment_count: number;
    repost_count: number;
    created_at: Date;
    updated_at: Date;
}

export interface Like {
    id: number;
    user_id: number;
    tweet_id: number;
    created_at: Date;
}

export interface Comment {
    id: number;
    user_id: number;
    tweet_id: number;
    content: string;
    created_at: Date;
}

export interface Follow {
    id: number;
    follower_id: number;
    following_id: number;
    created_at: Date;
}

export interface OTP {
    id: number;
    email: string;
    otp: string;
    expires_at: Date;
    is_used: boolean;
    created_at: Date;
}

export interface TweetWithDetails extends Tweet {
    username: string;
    full_name: string;
    profile_picture: string;
    is_liked?: boolean;
    is_reposted?: boolean;
}

export interface UserWithFollowStatus extends User {
    is_following?: boolean;
    followers_count?: number;
    following_count?: number;
}

export interface AuthRequest extends Request {
    userId?: number;
}

export interface RowDataPacket extends Array<any> {
    [index: number]: any;
}

export interface ResultSetHeader {
    affectedRows: number;
    insertId: number;
}
