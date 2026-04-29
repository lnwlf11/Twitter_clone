import mysql from 'mysql2';
import { Comment, ResultSetHeader } from '../types';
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

export class CommentModel {
    static async create(commentData: Omit<Comment, 'id' | 'created_at'>): Promise<number> {
        const [result] = await promisePool.execute<ResultSetHeader>(
            'INSERT INTO comments (user_id, tweet_id, content) VALUES (?, ?, ?)',
            [commentData.user_id, commentData.tweet_id, commentData.content]
        );
        
        if (result.affectedRows > 0) {
            await TweetModel.incrementCommentCount(commentData.tweet_id);
            return result.insertId;
        }
        return 0;
    }

    static async getTweetComments(tweetId: number): Promise<any[]> {
        const [rows] = await promisePool.execute<any[]>(
            `SELECT c.*, u.username, u.full_name, u.profile_picture
             FROM comments c
             JOIN users u ON c.user_id = u.id
             WHERE c.tweet_id = ?
             ORDER BY c.created_at DESC`,
            [tweetId]
        );
        return rows;
    }

    static async deleteComment(commentId: number, userId: number): Promise<boolean> {
        const [result] = await promisePool.execute<ResultSetHeader>(
            'DELETE FROM comments WHERE id = ? AND user_id = ?',
            [commentId, userId]
        );
        return result.affectedRows > 0;
    }
}
