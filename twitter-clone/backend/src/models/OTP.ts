import mysql from 'mysql2';
import { OTP, ResultSetHeader } from '../types';

const promisePool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'twitter_clone',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
}).promise();

export class OTPModel {
    static async generateOTP(email: string): Promise<string> {
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = new Date(Date.now() + 2 * 60 * 1000);
        
        await this.deleteByEmail(email);
        
        await promisePool.execute<ResultSetHeader>(
            'INSERT INTO otps (email, otp, expires_at) VALUES (?, ?, ?)',
            [email, otp, expiresAt]
        );
        
        return otp;
    }

    static async verifyOTP(email: string, otp: string): Promise<boolean> {
        const [rows] = await promisePool.execute<any[]>(
            'SELECT * FROM otps WHERE email = ? AND otp = ? AND is_used = FALSE AND expires_at > NOW()',
            [email, otp]
        );
        
        if (rows.length > 0) {
            await promisePool.execute(
                'UPDATE otps SET is_used = TRUE WHERE id = ?',
                [rows[0].id]
            );
            return true;
        }
        return false;
    }

    static async deleteByEmail(email: string): Promise<void> {
        await promisePool.execute(
            'DELETE FROM otps WHERE email = ?',
            [email]
        );
    }
}
