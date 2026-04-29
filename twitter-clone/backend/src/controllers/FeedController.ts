import { Request, Response } from 'express';
import { TweetModel, UserModel } from '../models';
import { AuthRequest } from '../types';

export class FeedController {
    static async showFeed(req: AuthRequest, res: Response): Promise<void> {
        try {
            const userId = req.userId;
            
            if (!userId) {
                res.redirect('/auth/login');
                return;
            }
            
            const user = await UserModel.findById(userId);
            const tweets = await TweetModel.getFeedTweets(userId);
            
            res.send(`
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>Twitter Clone - Feed</title>
                    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/css/bootstrap.min.css" rel="stylesheet">
                    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
                    <style>
                        body { background-color: #f5f8fa; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
                        .sidebar { background: white; border-radius: 15px; padding: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); margin-bottom: 20px; }
                        .tweet-form { background: white; border-radius: 15px; padding: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); margin-bottom: 20px; }
                        .tweet-card { background: white; border-radius: 15px; padding: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); margin-bottom: 20px; }
                        .profile-img { width: 50px; height: 50px; border-radius: 50%; object-fit: cover; }
                        .nav-link { color: #657786; text-decoration: none; padding: 10px 15px; border-radius: 30px; transition: all 0.2s; }
                        .nav-link:hover, .nav-link.active { background-color: #1DA1F2; color: white; }
                        .btn-primary { background-color: #1DA1F2; border-color: #1DA1F2; border-radius: 50px; }
                        .btn-outline-primary { border-color: #1DA1F2; color: #1DA1F2; border-radius: 50px; }
                    </style>
                </head>
                <body>
                    <div class="container mt-4">
                        <div class="row">
                            <!-- Left Sidebar -->
                            <div class="col-md-3">
                                <div class="sidebar">
                                    <h4 class="mb-4"><i class="fab fa-twitter text-primary"></i> Twitter Clone</h4>
                                    <nav class="flex-column">
                                        <a href="/feed" class="nav-link active"><i class="fas fa-home"></i> Home</a>
                                        <a href="/profile/edit" class="nav-link"><i class="fas fa-user"></i> Profile</a>
                                        <a href="#" class="nav-link"><i class="fas fa-search"></i> Explore</a>
                                        <a href="#" class="nav-link"><i class="fas fa-bell"></i> Notifications</a>
                                        <a href="#" class="nav-link"><i class="fas fa-envelope"></i> Messages</a>
                                        <hr>
                                        <form action="/auth/logout" method="POST" class="d-inline">
                                            <button type="submit" class="btn btn-outline-primary w-100"><i class="fas fa-sign-out-alt"></i> Logout</button>
                                        </form>
                                    </nav>
                                </div>
                            </div>
                            
                            <!-- Main Feed -->
                            <div class="col-md-6">
                                <!-- Tweet Form -->
                                <div class="tweet-form">
                                    <form action="/tweet/create" method="POST" enctype="multipart/form-data">
                                        <div class="d-flex">
                                            <img src="${user?.profile_picture}" class="profile-img me-3" alt="Profile">
                                            <div class="flex-grow-1">
                                                <textarea class="form-control border-0" name="content" rows="3" placeholder="What's happening?" maxlength="280" required></textarea>
                                                <div class="d-flex justify-content-between align-items-center mt-3">
                                                    <div>
                                                        <label for="image" class="btn btn-light btn-sm">
                                                            <i class="fas fa-image"></i> Image
                                                        </label>
                                                        <input type="file" id="image" name="image" accept="image/*" style="display: none;">
                                                    </div>
                                                    <button type="submit" class="btn btn-primary">Tweet</button>
                                                </div>
                                            </div>
                                        </div>
                                    </form>
                                </div>
                                
                                <!-- Tweets -->
                                ${tweets.map(tweet => `
                                    <div class="tweet-card">
                                        <div class="d-flex">
                                            <img src="${tweet.profile_picture}" class="profile-img me-3" alt="Profile">
                                            <div class="flex-grow-1">
                                                <div class="d-flex justify-content-between align-items-start">
                                                    <div>
                                                        <h6 class="mb-0">${tweet.full_name} <span class="text-muted">@${tweet.username}</span></h6>
                                                        <small class="text-muted">${new Date(tweet.created_at).toLocaleString()}</small>
                                                    </div>
                                                    ${tweet.user_id === userId ? `
                                                        <form action="/tweet/${tweet.id}/delete" method="POST" class="d-inline">
                                                            <button type="submit" class="btn btn-sm btn-outline-danger" onclick="return confirm('Are you sure?')">
                                                                <i class="fas fa-trash"></i>
                                                            </button>
                                                        </form>
                                                    ` : ''}
                                                </div>
                                                <p class="mt-2">${tweet.content}</p>
                                                ${tweet.image ? `<img src="${tweet.image}" class="img-fluid rounded mb-3" alt="Tweet image">` : ''}
                                                <div class="d-flex justify-content-between">
                                                    <form action="/tweet/${tweet.id}/like" method="POST" class="d-inline">
                                                        <button type="submit" class="btn btn-sm ${tweet.is_liked ? 'btn-danger' : 'btn-outline-danger'}">
                                                            <i class="${tweet.is_liked ? 'fas' : 'far'} fa-heart"></i> ${tweet.like_count}
                                                        </button>
                                                    </form>
                                                    <a href="/tweet/${tweet.id}" class="btn btn-sm btn-outline-primary">
                                                        <i class="far fa-comment"></i> ${tweet.comment_count}
                                                    </a>
                                                    <button class="btn btn-sm btn-outline-success">
                                                        <i class="fas fa-retweet"></i> ${tweet.repost_count}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                `).join('')}
                                
                                ${tweets.length === 0 ? '<div class="text-center text-muted py-5">No tweets yet. Follow some users to see their tweets!</div>' : ''}
                            </div>
                            
                            <!-- Right Sidebar -->
                            <div class="col-md-3">
                                <div class="sidebar">
                                    <h5 class="mb-3">Search</h5>
                                    <form action="/search/tweets" method="GET" class="mb-3">
                                        <div class="input-group">
                                            <input type="text" name="q" class="form-control" placeholder="Search tweets...">
                                            <button type="submit" class="btn btn-primary">
                                                <i class="fas fa-search"></i>
                                            </button>
                                        </div>
                                    </form>
                                    
                                    <form action="/search/users" method="GET">
                                        <div class="input-group">
                                            <input type="text" name="q" class="form-control" placeholder="Search users...">
                                            <button type="submit" class="btn btn-primary">
                                                <i class="fas fa-user"></i>
                                            </button>
                                        </div>
                                    </form>
                                </div>
                                
                                <div class="sidebar">
                                    <h5 class="mb-3">Trending</h5>
                                    <div class="small">
                                        <div class="mb-3">
                                            <strong>#Technology</strong>
                                            <div class="text-muted">1.2K tweets</div>
                                        </div>
                                        <div class="mb-3">
                                            <strong>#WebDev</strong>
                                            <div class="text-muted">856 tweets</div>
                                        </div>
                                        <div class="mb-3">
                                            <strong>#JavaScript</strong>
                                            <div class="text-muted">642 tweets</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </body>
                </html>
            `);
        } catch (error) {
            console.error(error);
            res.send(`<script>alert('Error loading feed'); window.location.href='/auth/login';</script>`);
        }
    }
}
