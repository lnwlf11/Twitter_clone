import mysql from 'mysql2';
import fs from 'fs';

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'twitter_clone',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

const promisePool = pool.promise();

export async function initializeDatabase(): Promise<void> {
    const createUsersTable = `
        CREATE TABLE IF NOT EXISTS users (
            id INT PRIMARY KEY AUTO_INCREMENT,
            username VARCHAR(50) UNIQUE NOT NULL,
            email VARCHAR(100) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL,
            full_name VARCHAR(100) NOT NULL,
            bio TEXT,
            profile_picture VARCHAR(255) DEFAULT '/uploads/default-profile.png',
            cover_image VARCHAR(255) DEFAULT '/uploads/default-cover.png',
            timezone VARCHAR(50) DEFAULT 'UTC',
            email_verified BOOLEAN DEFAULT FALSE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            INDEX idx_username (username),
            INDEX idx_email (email)
        )
    `;

    const createTweetsTable = `
        CREATE TABLE IF NOT EXISTS tweets (
            id INT PRIMARY KEY AUTO_INCREMENT,
            user_id INT NOT NULL,
            content TEXT NOT NULL,
            image VARCHAR(255),
            like_count INT DEFAULT 0,
            comment_count INT DEFAULT 0,
            repost_count INT DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            INDEX idx_user_id (user_id),
            INDEX idx_created_at (created_at),
            FULLTEXT INDEX idx_content (content)
        )
    `;

    const createLikesTable = `
        CREATE TABLE IF NOT EXISTS likes (
            id INT PRIMARY KEY AUTO_INCREMENT,
            user_id INT NOT NULL,
            tweet_id INT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (tweet_id) REFERENCES tweets(id) ON DELETE CASCADE,
            UNIQUE KEY unique_like (user_id, tweet_id),
            INDEX idx_tweet_id (tweet_id),
            INDEX idx_user_id (user_id)
        )
    `;

    const createCommentsTable = `
        CREATE TABLE IF NOT EXISTS comments (
            id INT PRIMARY KEY AUTO_INCREMENT,
            user_id INT NOT NULL,
            tweet_id INT NOT NULL,
            content TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (tweet_id) REFERENCES tweets(id) ON DELETE CASCADE,
            INDEX idx_tweet_id (tweet_id),
            INDEX idx_user_id (user_id)
        )
    `;

    const createFollowsTable = `
        CREATE TABLE IF NOT EXISTS follows (
            id INT PRIMARY KEY AUTO_INCREMENT,
            follower_id INT NOT NULL,
            following_id INT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (follower_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (following_id) REFERENCES users(id) ON DELETE CASCADE,
            UNIQUE KEY unique_follow (follower_id, following_id),
            INDEX idx_follower_id (follower_id),
            INDEX idx_following_id (following_id)
        )
    `;

    const createOtpsTable = `
        CREATE TABLE IF NOT EXISTS otps (
            id INT PRIMARY KEY AUTO_INCREMENT,
            email VARCHAR(100) NOT NULL,
            otp VARCHAR(6) NOT NULL,
            expires_at TIMESTAMP NOT NULL,
            is_used BOOLEAN DEFAULT FALSE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_email (email),
            INDEX idx_expires_at (expires_at)
        )
    `;

    try {
        await promisePool.execute(createUsersTable);
        await promisePool.execute(createTweetsTable);
        await promisePool.execute(createLikesTable);
        await promisePool.execute(createCommentsTable);
        await promisePool.execute(createFollowsTable);
        await promisePool.execute(createOtpsTable);
        console.log('Database tables initialized successfully');
        
        // Create upload directories
        if (!fs.existsSync('./frontend/public/uploads')) {
            fs.mkdirSync('./frontend/public/uploads', { recursive: true });
        }
        
        // Create default profile pictures if they don't exist
        const defaultProfilePath = './frontend/public/uploads/default-profile.png';
        const defaultCoverPath = './frontend/public/uploads/default-cover.png';
        
        if (!fs.existsSync(defaultProfilePath)) {
            // Create a simple text file as placeholder (in production, use actual images)
            fs.writeFileSync(defaultProfilePath, 'Default Profile Image Placeholder');
        }
        if (!fs.existsSync(defaultCoverPath)) {
            fs.writeFileSync(defaultCoverPath, 'Default Cover Image Placeholder');
        }
    } catch (error) {
        console.error('Database initialization error:', error);
    }
}

export { promisePool };
