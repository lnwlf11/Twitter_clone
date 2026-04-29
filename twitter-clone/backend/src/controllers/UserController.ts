import { Request, Response } from 'express';
import { UserModel, FollowModel } from '../models';
import { AuthRequest } from '../types';

export class UserController {
    static async showProfile(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { username } = req.params;
            const currentUserId = req.userId;
            
            const user = await UserModel.findByUsername(username);
            if (!user) {
                res.send(`<script>alert('User not found'); window.location.href='/feed';</script>`);
                return;
            }
            
            const userWithStats = await UserModel.getUserWithFollowStats(user.id, currentUserId);
            const tweets = await UserModel.getUserTweets(user.id, currentUserId);
            
            res.send(`
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>Twitter Clone - ${user.full_name}</title>
                    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/css/bootstrap.min.css" rel="stylesheet">
                    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
                    <style>
                        body { background-color: #f5f8fa; }
                        .profile-header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 60px 0; }
                        .profile-img { width: 120px; height: 120px; border-radius: 50%; border: 4px solid white; object-fit: cover; }
                        .tweet-card { border: none; border-radius: 15px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); margin-bottom: 20px; }
                        .tweet-profile-img { width: 50px; height: 50px; border-radius: 50%; object-fit: cover; }
                        .stats-card { background: white; border-radius: 15px; padding: 20px; text-align: center; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
                    </style>
                </head>
                <body>
                    <div class="profile-header">
                        <div class="container">
                            <div class="row align-items-center">
                                <div class="col-md-3 text-center">
                                    <img src="${userWithStats?.profile_picture}" class="profile-img" alt="Profile">
                                </div>
                                <div class="col-md-6">
                                    <h2>${userWithStats?.full_name}</h2>
                                    <p class="mb-2">@${userWithStats?.username}</p>
                                    <p class="mb-3">${userWithStats?.bio || 'No bio available'}</p>
                                    <div class="d-flex gap-4">
                                        <div>
                                            <strong>${userWithStats?.followers_count || 0}</strong>
                                            <div>Followers</div>
                                        </div>
                                        <div>
                                            <strong>${userWithStats?.following_count || 0}</strong>
                                            <div>Following</div>
                                        </div>
                                        <div>
                                            <strong>${tweets.length}</strong>
                                            <div>Tweets</div>
                                        </div>
                                    </div>
                                </div>
                                <div class="col-md-3 text-center">
                                    ${currentUserId && currentUserId !== user.id ? `
                                        <form action="/user/${username}/follow" method="POST" class="d-inline">
                                            <button type="submit" class="btn ${userWithStats?.is_following ? 'btn-secondary' : 'btn-primary'}">
                                                ${userWithStats?.is_following ? 'Unfollow' : 'Follow'}
                                            </button>
                                        </form>
                                    ` : ''}
                                    ${currentUserId === user.id ? `
                                        <a href="/profile/edit" class="btn btn-outline-light">Edit Profile</a>
                                    ` : ''}
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="container mt-4">
                        <div class="row">
                            <div class="col-md-8 offset-md-2">
                                <h4 class="mb-4">Tweets</h4>
                                ${tweets.map(tweet => `
                                    <div class="tweet-card card">
                                        <div class="card-body">
                                            <div class="d-flex">
                                                <img src="${tweet.profile_picture}" class="tweet-profile-img me-3" alt="Profile">
                                                <div class="flex-grow-1">
                                                    <h6 class="mb-0">${tweet.full_name} <span class="text-muted">@${tweet.username}</span></h6>
                                                    <small class="text-muted">${new Date(tweet.created_at).toLocaleString()}</small>
                                                    <p class="mt-2">${tweet.content}</p>
                                                    ${tweet.image ? `<img src="${tweet.image}" class="img-fluid rounded mb-3" alt="Tweet image">` : ''}
                                                    <div class="d-flex justify-content-between">
                                                        <span class="text-muted"><i class="far fa-heart"></i> ${tweet.like_count} Likes</span>
                                                        <span class="text-muted"><i class="far fa-comment"></i> ${tweet.comment_count} Comments</span>
                                                        <span class="text-muted"><i class="fas fa-retweet"></i> ${tweet.repost_count} Reposts</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                `).join('')}
                                
                                ${tweets.length === 0 ? '<p class="text-center text-muted">No tweets yet</p>' : ''}
                            </div>
                        </div>
                    </div>
                </body>
                </html>
            `);
        } catch (error) {
            console.error(error);
            res.send(`<script>alert('Error loading profile'); window.location.href='/feed';</script>`);
        }
    }

    static async followUser(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { username } = req.params;
            const currentUserId = req.userId;
            
            if (!currentUserId) {
                res.redirect('/auth/login');
                return;
            }
            
            const user = await UserModel.findByUsername(username);
            if (!user) {
                res.send(`<script>alert('User not found'); window.location.href='/feed';</script>`);
                return;
            }
            
            const isFollowing = await FollowModel.isFollowing(currentUserId, user.id);
            
            if (isFollowing) {
                await FollowModel.delete(currentUserId, user.id);
            } else {
                await FollowModel.create({ follower_id: currentUserId, following_id: user.id });
            }
            
            res.redirect(`/user/${username}`);
        } catch (error) {
            console.error(error);
            res.send(`<script>alert('Error following user'); window.location.href='/feed';</script>`);
        }
    }

    static async showEditProfile(req: AuthRequest, res: Response): Promise<void> {
        try {
            const userId = req.userId;
            
            if (!userId) {
                res.redirect('/auth/login');
                return;
            }
            
            const user = await UserModel.findById(userId);
            if (!user) {
                res.send(`<script>alert('User not found'); window.location.href='/feed';</script>`);
                return;
            }
            
            res.send(`
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>Edit Profile - Twitter Clone</title>
                    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/css/bootstrap.min.css" rel="stylesheet">
                    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
                    <style>
                        body { background-color: #f5f8fa; }
                        .card { border: none; border-radius: 15px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
                        .btn-primary { background-color: #1DA1F2; border-color: #1DA1F2; border-radius: 50px; }
                    </style>
                </head>
                <body>
                    <div class="container mt-5">
                        <div class="row justify-content-center">
                            <div class="col-md-6">
                                <div class="card">
                                    <div class="card-body">
                                        <h2 class="text-center mb-4"><i class="fab fa-twitter text-primary"></i> Edit Profile</h2>
                                        <form action="/profile/edit" method="POST" enctype="multipart/form-data">
                                            <div class="mb-3">
                                                <label for="full_name" class="form-label">Full Name</label>
                                                <input type="text" class="form-control" id="full_name" name="full_name" value="${user.full_name}" required>
                                            </div>
                                            <div class="mb-3">
                                                <label for="bio" class="form-label">Bio</label>
                                                <textarea class="form-control" id="bio" name="bio" rows="3">${user.bio || ''}</textarea>
                                            </div>
                                            <div class="mb-3">
                                                <label for="timezone" class="form-label">Timezone</label>
                                                <select class="form-control" id="timezone" name="timezone">
                                                    <option value="UTC" ${user.timezone === 'UTC' ? 'selected' : ''}>UTC</option>
                                                    <option value="America/New_York" ${user.timezone === 'America/New_York' ? 'selected' : ''}>Eastern Time</option>
                                                    <option value="America/Los_Angeles" ${user.timezone === 'America/Los_Angeles' ? 'selected' : ''}>Pacific Time</option>
                                                    <option value="Europe/London" ${user.timezone === 'Europe/London' ? 'selected' : ''}>London</option>
                                                    <option value="Asia/Tokyo" ${user.timezone === 'Asia/Tokyo' ? 'selected' : ''}>Tokyo</option>
                                                </select>
                                            </div>
                                            <div class="mb-3">
                                                <label for="profile_picture" class="form-label">Profile Picture</label>
                                                <input type="file" class="form-control" id="profile_picture" name="profile_picture" accept="image/*">
                                            </div>
                                            <div class="mb-3">
                                                <label for="cover_image" class="form-label">Cover Image</label>
                                                <input type="file" class="form-control" id="cover_image" name="cover_image" accept="image/*">
                                            </div>
                                            <button type="submit" class="btn btn-primary w-100">Update Profile</button>
                                        </form>
                                        <div class="mt-3 text-center">
                                            <a href="/feed">Cancel</a>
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
            res.send(`<script>alert('Error loading edit profile'); window.location.href='/feed';</script>`);
        }
    }

    static async updateProfile(req: AuthRequest, res: Response): Promise<void> {
        try {
            const userId = req.userId;
            const { full_name, bio, timezone } = req.body;
            
            if (!userId) {
                res.redirect('/auth/login');
                return;
            }
            
            const updates: any = { full_name, bio, timezone };
            
            if (req.files) {
                const files = req.files as any;
                if (files.profile_picture) {
                    updates.profile_picture = `/uploads/${files.profile_picture[0].filename}`;
                }
                if (files.cover_image) {
                    updates.cover_image = `/uploads/${files.cover_image[0].filename}`;
                }
            }
            
            await UserModel.updateProfile(userId, updates);
            
            res.send(`
                <script>
                    alert('Profile updated successfully');
                    window.location.href='/feed';
                </script>
            `);
        } catch (error) {
            console.error(error);
            res.send(`<script>alert('Error updating profile'); window.location.href='/profile/edit';</script>`);
        }
    }

    static async searchUsers(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { q } = req.query;
            const currentUserId = req.userId;
            
            if (!q || !currentUserId) {
                res.redirect('/feed');
                return;
            }
            
            const users = await UserModel.searchUsers(q as string, currentUserId);
            
            res.send(`
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>Twitter Clone - User Search</title>
                    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/css/bootstrap.min.css" rel="stylesheet">
                    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
                    <style>
                        body { background-color: #f5f8fa; }
                        .user-card { border: none; border-radius: 15px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); margin-bottom: 20px; }
                        .profile-img { width: 60px; height: 60px; border-radius: 50%; object-fit: cover; }
                    </style>
                </head>
                <body>
                    <div class="container mt-4">
                        <div class="row">
                            <div class="col-md-8 offset-md-2">
                                <h3 class="mb-4">Search Results for "${q}"</h3>
                                ${users.map(user => `
                                    <div class="user-card card">
                                        <div class="card-body">
                                            <div class="d-flex align-items-center">
                                                <img src="${user.profile_picture}" class="profile-img me-3" alt="Profile">
                                                <div class="flex-grow-1">
                                                    <h6 class="mb-0">${user.full_name}</h6>
                                                    <p class="mb-0 text-muted">@${user.username}</p>
                                                    <p class="mb-0">${user.bio || 'No bio available'}</p>
                                                </div>
                                                <div>
                                                    <a href="/user/${user.username}" class="btn btn-primary">View Profile</a>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                `).join('')}
                                <div class="mt-3">
                                    <a href="/feed" class="btn btn-secondary">Back to Feed</a>
                                </div>
                            </div>
                        </div>
                    </div>
                </body>
                </html>
            `);
        } catch (error) {
            console.error(error);
            res.send(`<script>alert('Error searching users'); window.location.href='/feed';</script>`);
        }
    }
}
