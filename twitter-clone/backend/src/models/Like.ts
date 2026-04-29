import mysql from 'mysql2';
import { Like, ResultSetHeader } from '../types';
import { TweetModel } from './Tweet';

const promisePool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'twitter_clone',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
}).promise();

export class LikeModel {
    static async create(likeData: Omit<Like, 'id' | 'created_at'>): Promise<boolean> {
        try {
            const [result] = await promisePool.execute<ResultSetHeader>(
                'INSERT INTO likes (user_id, tweet_id) VALUES (?, ?)',
                [likeData.user_id, likeData.tweet_id]
            );
            
            if (result.affectedRows > 0) {
                await TweetModel.incrementLikeCount(likeData.tweet_id);
                return true;
            }
            return false;
        } catch (error) {
            return false;
        }
    }

    static async delete(userId: number, tweetId: number): Promise<boolean> {
        const [result] = await promisePool.execute<ResultSetHeader>(
            'DELETE FROM likes WHERE user_id = ? AND tweet_id = ?',
            [userId, tweetId]
        );
        
        if (result.affectedRows > 0) {
            await TweetModel.decrementLikeCount(tweetId);
            return true;
        }
        return false;
    }

    static async isLiked(userId: number, tweetId: number): Promise<boolean> {
        const [rows] = await promisePool.execute<any[]>(
            'SELECT * FROM likes WHERE user_id = ? AND tweet_id = ?',
            [userId, tweetId]
        );
        return rows.length > 0;
    }
}
