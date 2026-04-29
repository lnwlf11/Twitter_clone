import mysql from 'mysql2';
import bcrypt from 'bcryptjs';
import { User, UserWithFollowStatus, RowDataPacket, ResultSetHeader } from '../types';

const promisePool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'twitter_clone',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
}).promise();

export class UserModel {
    static async create(userData: Omit<User, 'id' | 'created_at' | 'updated_at' | 'email_verified'>): Promise<number> {
        const hashedPassword = await bcrypt.hash(userData.password, 10);
        const [result] = await promisePool.execute<ResultSetHeader>(
            'INSERT INTO users (username, email, password, full_name, bio, timezone) VALUES (?, ?, ?, ?, ?, ?)',
            [userData.username, userData.email, hashedPassword, userData.full_name, userData.bio || null, userData.timezone || 'UTC']
        );
        return result.insertId;
    }

    static async findByEmail(email: string): Promise<User | null> {
        const [rows] = await promisePool.execute<any[]>(
            'SELECT * FROM users WHERE email = ?',
            [email]
        );
        return rows[0] || null;
    }

    static async findByUsername(username: string): Promise<User | null> {
        const [rows] = await promisePool.execute<any[]>(
            'SELECT * FROM users WHERE username = ?',
            [username]
        );
        return rows[0] || null;
    }

    static async findById(id: number): Promise<UserWithFollowStatus | null> {
        const [rows] = await promisePool.execute<any[]>(
            'SELECT id, username, email, full_name, bio, profile_picture, cover_image, timezone, email_verified, created_at FROM users WHERE id = ?',
            [id]
        );
        return rows[0] || null;
    }

    static async getUserWithFollowStats(userId: number, currentUserId?: number): Promise<UserWithFollowStatus | null> {
        let query = `
            SELECT u.id, u.username, u.email, u.full_name, u.bio, u.profile_picture, 
                   u.cover_image, u.timezone, u.created_at,
                   (SELECT COUNT(*) FROM follows WHERE following_id = u.id) as followers_count,
                   (SELECT COUNT(*) FROM follows WHERE follower_id = u.id) as following_count
        `;
        
        if (currentUserId) {
            query += `,
                   (SELECT COUNT(*) FROM follows WHERE follower_id = ? AND following_id = u.id) as is_following
            `;
        }
        
        query += ` FROM users u WHERE u.id = ?`;
        
        const params = currentUserId ? [currentUserId, userId] : [userId];
        const [rows] = await promisePool.execute<any[]>(query, params);
        return rows[0] || null;
    }

    static async updateProfile(userId: number, updates: Partial<User>): Promise<boolean> {
        const fields: string[] = [];
        const values: any[] = [];

        if (updates.full_name) {
            fields.push('full_name = ?');
            values.push(updates.full_name);
        }
        if (updates.bio !== undefined) {
            fields.push('bio = ?');
            values.push(updates.bio);
        }
        if (updates.timezone) {
            fields.push('timezone = ?');
            values.push(updates.timezone);
        }
        if (updates.profile_picture) {
            fields.push('profile_picture = ?');
            values.push(updates.profile_picture);
        }
        if (updates.cover_image) {
            fields.push('cover_image = ?');
            values.push(updates.cover_image);
        }

        if (fields.length === 0) return false;

        values.push(userId);
        const [result] = await promisePool.execute<ResultSetHeader>(
            `UPDATE users SET ${fields.join(', ')} WHERE id = ?`,
            values
        );
        return result.affectedRows > 0;
    }

    static async updatePassword(userId: number, newPassword: string): Promise<boolean> {
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        const [result] = await promisePool.execute<ResultSetHeader>(
            'UPDATE users SET password = ? WHERE id = ?',
            [hashedPassword, userId]
        );
        return result.affectedRows > 0;
    }

    static async verifyPassword(user: User, password: string): Promise<boolean> {
        return bcrypt.compare(password, user.password);
    }

    static async searchUsers(query: string, currentUserId: number): Promise<UserWithFollowStatus[]> {
        const [rows] = await promisePool.execute<any[]>(
            `SELECT u.id, u.username, u.full_name, u.profile_picture, u.bio,
                    (SELECT COUNT(*) FROM follows WHERE follower_id = ? AND following_id = u.id) as is_following
             FROM users u 
             WHERE u.username LIKE ? OR u.full_name LIKE ?
             AND u.id != ?
             LIMIT 20`,
            [currentUserId, `%${query}%`, `%${query}%`, currentUserId]
        );
        return rows;
    }
}
