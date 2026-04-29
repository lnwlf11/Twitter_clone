import mysql from 'mysql2';
import { Follow, ResultSetHeader } from '../types';

const promisePool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'twitter_clone',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
}).promise();

export class FollowModel {
    static async create(followData: Omit<Follow, 'id' | 'created_at'>): Promise<boolean> {
        try {
            const [result] = await promisePool.execute<ResultSetHeader>(
                'INSERT INTO follows (follower_id, following_id) VALUES (?, ?)',
                [followData.follower_id, followData.following_id]
            );
            return result.affectedRows > 0;
        } catch (error) {
            return false;
        }
    }

    static async delete(followerId: number, followingId: number): Promise<boolean> {
        const [result] = await promisePool.execute<ResultSetHeader>(
            'DELETE FROM follows WHERE follower_id = ? AND following_id = ?',
            [followerId, followingId]
        );
        return result.affectedRows > 0;
    }

    static async isFollowing(followerId: number, followingId: number): Promise<boolean> {
        const [rows] = await promisePool.execute<any[]>(
            'SELECT * FROM follows WHERE follower_id = ? AND following_id = ?',
            [followerId, followingId]
        );
        return rows.length > 0;
    }

    static async getFollowers(userId: number): Promise<any[]> {
        const [rows] = await promisePool.execute<any[]>(
            `SELECT u.id, u.username, u.full_name, u.profile_picture, u.bio
             FROM follows f
             JOIN users u ON f.follower_id = u.id
             WHERE f.following_id = ?
             ORDER BY f.created_at DESC`,
            [userId]
        );
        return rows;
    }

    static async getFollowing(userId: number): Promise<any[]> {
        const [rows] = await promisePool.execute<any[]>(
            `SELECT u.id, u.username, u.full_name, u.profile_picture, u.bio
             FROM follows f
             JOIN users u ON f.following_id = u.id
             WHERE f.follower_id = ?
             ORDER BY f.created_at DESC`,
            [userId]
        );
        return rows;
    }
}
