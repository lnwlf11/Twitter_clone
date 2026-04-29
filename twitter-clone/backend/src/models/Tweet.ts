import mysql from 'mysql2';
import { Tweet, TweetWithDetails, RowDataPacket, ResultSetHeader } from '../types';

const promisePool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'twitter_clone',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
}).promise();

export class TweetModel {
    static async create(tweetData: Omit<Tweet, 'id' | 'created_at' | 'updated_at' | 'like_count' | 'comment_count' | 'repost_count'>): Promise<number> {
        const [result] = await promisePool.execute<ResultSetHeader>(
            'INSERT INTO tweets (user_id, content, image) VALUES (?, ?, ?)',
            [tweetData.user_id, tweetData.content, tweetData.image || null]
        );
        return result.insertId;
    }

    static async findById(id: number): Promise<TweetWithDetails | null> {
        const [rows] = await promisePool.execute<any[]>(
            `SELECT t.*, u.username, u.full_name, u.profile_picture
             FROM tweets t
             JOIN users u ON t.user_id = u.id
             WHERE t.id = ?`,
            [id]
        );
        return rows[0] || null;
    }

    static async getUserTweets(userId: number, currentUserId?: number): Promise<TweetWithDetails[]> {
        let query = `
            SELECT t.*, u.username, u.full_name, u.profile_picture
        `;
        
        if (currentUserId) {
            query += `,
                   (SELECT COUNT(*) FROM likes WHERE tweet_id = t.id AND user_id = ?) as is_liked
            `;
        }
        
        query += `
            FROM tweets t
            JOIN users u ON t.user_id = u.id
            WHERE t.user_id = ?
            ORDER BY t.created_at DESC
        `;
        
        const params = currentUserId ? [currentUserId, userId] : [userId];
        const [rows] = await promisePool.execute<any[]>(query, params);
        return rows;
    }

    static async getFeedTweets(userId: number): Promise<TweetWithDetails[]> {
        const [rows] = await promisePool.execute<any[]>(
            `SELECT t.*, u.username, u.full_name, u.profile_picture,
                    (SELECT COUNT(*) FROM likes WHERE tweet_id = t.id AND user_id = ?) as is_liked
             FROM tweets t
             JOIN users u ON t.user_id = u.id
             WHERE t.user_id = ? 
                OR t.user_id IN (SELECT following_id FROM follows WHERE follower_id = ?)
             ORDER BY t.created_at DESC
             LIMIT 50`,
            [userId, userId, userId]
        );
        return rows;
    }

    static async deleteTweet(tweetId: number, userId: number): Promise<boolean> {
        const [result] = await promisePool.execute<ResultSetHeader>(
            'DELETE FROM tweets WHERE id = ? AND user_id = ?',
            [tweetId, userId]
        );
        return result.affectedRows > 0;
    }

    static async updateTweet(tweetId: number, userId: number, content: string): Promise<boolean> {
        const [result] = await promisePool.execute<ResultSetHeader>(
            'UPDATE tweets SET content = ? WHERE id = ? AND user_id = ?',
            [content, tweetId, userId]
        );
        return result.affectedRows > 0;
    }

    static async incrementLikeCount(tweetId: number): Promise<void> {
        await promisePool.execute(
            'UPDATE tweets SET like_count = like_count + 1 WHERE id = ?',
            [tweetId]
        );
    }

    static async decrementLikeCount(tweetId: number): Promise<void> {
        await promisePool.execute(
            'UPDATE tweets SET like_count = like_count - 1 WHERE id = ? AND like_count > 0',
            [tweetId]
        );
    }

    static async incrementCommentCount(tweetId: number): Promise<void> {
        await promisePool.execute(
            'UPDATE tweets SET comment_count = comment_count + 1 WHERE id = ?',
            [tweetId]
        );
    }

    static async searchTweets(query: string): Promise<TweetWithDetails[]> {
        const [rows] = await promisePool.execute<any[]>(
            `SELECT t.*, u.username, u.full_name, u.profile_picture
             FROM tweets t
             JOIN users u ON t.user_id = u.id
             WHERE t.content LIKE ?
             ORDER BY t.created_at DESC
             LIMIT 50`,
            [`%${query}%`]
        );
        return rows;
    }
}
