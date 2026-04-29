# Twitter Clone

A full-stack Twitter clone built with TypeScript, Express, MySQL, and Bootstrap.

## Features

- **User Authentication**: Sign up, login, logout, password reset with OTP
- **Tweet Management**: Create, read, delete tweets with image support
- **Social Features**: Like tweets, comment on tweets, follow/unfollow users
- **User Profiles**: View user profiles, edit profile with images
- **Search**: Search tweets and users
- **Responsive Design**: Mobile-friendly interface with Bootstrap

## Tech Stack

### Backend
- **Node.js** with **TypeScript**
- **Express.js** framework
- **MySQL** database with **mysql2** driver
- **JWT** for authentication
- **bcryptjs** for password hashing
- **multer** for file uploads
- **cookie-parser** and **express-session** for session management

### Frontend
- **Bootstrap 5** for styling
- **Font Awesome** for icons
- **Vanilla JavaScript** for interactions
- **Responsive design** with mobile support

## Project Structure

```
twitter-clone/
├── backend/
│   ├── src/
│   │   ├── config/          # Database configuration
│   │   ├── controllers/     # Route controllers
│   │   ├── middleware/      # Express middleware
│   │   ├── models/         # Database models
│   │   ├── routes/         # API routes
│   │   ├── types/          # TypeScript type definitions
│   │   └── app.ts          # Main application file
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
├── frontend/
│   └── public/
│       ├── css/            # Stylesheets
│       ├── js/             # JavaScript files
│       └── uploads/        # User uploaded files
└── README.md
```

## Installation

### Prerequisites
- Node.js (v16 or higher)
- MySQL database
- npm or yarn

### Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd twitter-clone
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` file with your database credentials and other settings.

4. **Create MySQL database**
   ```sql
   CREATE DATABASE twitter_clone;
   ```

5. **Run the application**
   ```bash
   # For development
   npm run dev
   
   # For production
   npm run build
   npm start
   ```

6. **Access the application**
   Open your browser and navigate to `http://localhost:3000`

## Environment Variables

Create a `.env` file in the backend directory with the following variables:

```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=twitter_clone

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d

# Server Configuration
PORT=3000
NODE_ENV=development

# Session Configuration
SESSION_SECRET=your_session_secret_key_here

# File Upload Configuration
UPLOAD_MAX_SIZE=5242880
UPLOAD_ALLOWED_TYPES=image/jpeg,image/jpg,image/png,image/gif
```

## Database Schema

The application automatically creates the following tables:

- **users**: User information and profiles
- **tweets**: Tweet content and metadata
- **likes**: Tweet likes
- **comments**: Tweet comments
- **follows**: User follow relationships
- **otps**: One-time passwords for password reset

## API Routes

### Authentication
- `GET /auth/login` - Show login page
- `POST /auth/login` - Login user
- `GET /auth/signup` - Show signup page
- `POST /auth/signup` - Register new user
- `POST /auth/logout` - Logout user
- `GET /auth/forgot-password` - Show forgot password page
- `POST /auth/forgot-password` - Send OTP
- `POST /auth/verify-otp` - Verify OTP
- `POST /auth/reset-password` - Reset password

### Tweets
- `POST /tweet/create` - Create new tweet
- `DELETE /tweet/:id/delete` - Delete tweet
- `POST /tweet/:id/like` - Like/unlike tweet
- `POST /tweet/:id/comment` - Comment on tweet
- `GET /tweet/:id` - View single tweet

### Users
- `GET /user/:username` - View user profile
- `POST /user/:username/follow` - Follow/unfollow user
- `GET /user/search?q=query` - Search users

### Feed
- `GET /feed` - Main feed page

### Profile
- `GET /profile/edit` - Edit profile page
- `POST /profile/edit` - Update profile

### Search
- `GET /search/tweets?q=query` - Search tweets
- `GET /search/users?q=query` - Search users

## Features in Detail

### Authentication System
- JWT-based authentication
- Secure password hashing with bcrypt
- Session management with cookies
- Password reset with OTP verification

### Tweet System
- 280 character limit
- Image upload support
- Real-time like count
- Comment threading
- Tweet deletion by author

### User System
- Profile customization
- Profile and cover images
- Follow/unfollow functionality
- User search
- Follower/following counts

### UI/UX Features
- Responsive design for all devices
- Real-time character counter
- Image preview before upload
- Smooth animations and transitions
- Loading states
- Error handling with user-friendly messages

## Development

### Running in Development Mode
```bash
cd backend
npm run dev
```

This uses `ts-node-dev` for hot-reloading during development.

### Building for Production
```bash
cd backend
npm run build
npm start
```

### Linting
```bash
npm run lint
npm run lint:fix
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Future Enhancements

- [ ] Real-time notifications
- [ ] Direct messaging system
- [ ] Tweet threading (replies)
- [ ] Hashtag support
- [ ] Trending topics
- [ ] Email notifications
- [ ] API rate limiting
- [ ] Caching with Redis
- [ ] Unit and integration tests
- [ ] Docker containerization
- [ ] CI/CD pipeline

## Troubleshooting

### Common Issues

1. **Database Connection Errors**
   - Ensure MySQL is running
   - Check database credentials in `.env`
   - Verify database exists

2. **File Upload Issues**
   - Ensure uploads directory exists and is writable
   - Check file size limits
   - Verify allowed file types

3. **Authentication Issues**
   - Check JWT secret is set
   - Verify cookie settings
   - Clear browser cookies if needed

### Getting Help

If you encounter any issues, please:
1. Check the troubleshooting section above
2. Review the error logs
3. Create an issue with detailed information

## Acknowledgments

- Bootstrap for the UI framework
- Font Awesome for icons
- Express.js for the backend framework
- MySQL for the database
- The open-source community
