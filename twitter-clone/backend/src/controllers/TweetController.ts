import { Request, Response } from 'express';
import { TweetModel, LikeModel, CommentModel } from '../models';
import { AuthRequest } from '../types';

export class TweetController {
    static async createTweet(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { content } = req.body;
            const userId = req.userId;
            
            if (!userId) {
                res.redirect('/auth/login');
                return;
            }
            
            const tweetId = await TweetModel.create({
                user_id: userId,
                content,
                image: req.file ? `/uploads/${req.file.filename}` : null
            });
            
            res.redirect('/feed');
        } catch (error) {
            console.error(error);
            res.send(`<script>alert('Error creating tweet'); window.location.href='/feed';</script>`);
        }
    }

    static async deleteTweet(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { tweetId } = req.params;
            const userId = req.userId;
            
            if (!userId) {
                res.redirect('/auth/login');
                return;
            }
            
            const success = await TweetModel.deleteTweet(parseInt(tweetId), userId);
            if (success) {
                res.redirect('/feed');
            } else {
                res.send(`<script>alert('Tweet not found or unauthorized'); window.location.href='/feed';</script>`);
            }
        } catch (error) {
            console.error(error);
            res.send(`<script>alert('Error deleting tweet'); window.location.href='/feed';</script>`);
        }
    }

    static async likeTweet(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { tweetId } = req.params;
            const userId = req.userId;
            
            if (!userId) {
                res.redirect('/auth/login');
                return;
            }
            
            const isLiked = await LikeModel.isLiked(userId, parseInt(tweetId));
            
            if (isLiked) {
                await LikeModel.delete(userId, parseInt(tweetId));
            } else {
                await LikeModel.create({ user_id: userId, tweet_id: parseInt(tweetId) });
            }
            
            res.redirect('/feed');
        } catch (error) {
            console.error(error);
            res.send(`<script>alert('Error liking tweet'); window.location.href='/feed';</script>`);
        }
    }

    static async addComment(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { tweetId } = req.params;
            const { content } = req.body;
            const userId = req.userId;
            
            if (!userId) {
                res.redirect('/auth/login');
                return;
            }
            
            await CommentModel.create({
                user_id: userId,
                tweet_id: parseInt(tweetId),
                content
            });
            
            res.redirect(`/tweet/${tweetId}`);
        } catch (error) {
            console.error(error);
            res.send(`<script>alert('Error adding comment'); window.location.href='/tweet/${tweetId}';</script>`);
        }
    }

    static async showTweet(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { tweetId } = req.params;
            const userId = req.userId;
            
            const tweet = await TweetModel.findById(parseInt(tweetId));
            if (!tweet) {
                res.send(`<script>alert('Tweet not found'); window.location.href='/feed';</script>`);
                return;
            }
            
            const comments = await CommentModel.getTweetComments(parseInt(tweetId));
            
            res.send(`
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>Twitter Clone - Tweet</title>
                    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/css/bootstrap.min.css" rel="stylesheet">
                    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
                    <style>
                        body { background-color: #f5f8fa; }
                        .tweet-card { border: none; border-radius: 15px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); margin-bottom: 20px; }
                        .profile-img { width: 50px; height: 50px; border-radius: 50%; object-fit: cover; }
                        .comment-card { border-left: 3px solid #1DA1F2; margin-bottom: 15px; }
                    </style>
                </head>
                <body>
                    <div class="container mt-4">
                        <div class="row">
                            <div class="col-md-8 offset-md-2">
                                <div class="tweet-card card">
                                    <div class="card-body">
                                        <div class="d-flex">
                                            <img src="${tweet.profile_picture}" class="profile-img me-3" alt="Profile">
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
                                
                                <div class="card">
                                    <div class="card-body">
                                        <h5 class="mb-4">Comments</h5>
                                        ${comments.map(comment => `
                                            <div class="comment-card p-3 mb-3">
                                                <div class="d-flex">
                                                    <img src="${comment.profile_picture}" class="profile-img me-3" alt="Profile">
                                                    <div class="flex-grow-1">
                                                        <h6 class="mb-0">${comment.full_name} <span class="text-muted">@${comment.username}</span></h6>
                                                        <small class="text-muted">${new Date(comment.created_at).toLocaleString()}</small>
                                                        <p class="mt-2 mb-0">${comment.content}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        `).join('')}
                                        
                                        ${userId ? `
                                            <form action="/tweet/${tweetId}/comment" method="POST">
                                                <div class="mb-3">
                                                    <textarea class="form-control" name="content" rows="3" placeholder="Add a comment..." required></textarea>
                                                </div>
                                                <button type="submit" class="btn btn-primary">Comment</button>
                                            </form>
                                        ` : '<p class="text-muted">Login to comment</p>'}
                                    </div>
                                </div>
                                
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
            res.send(`<script>alert('Error loading tweet'); window.location.href='/feed';</script>`);
        }
    }

    static async searchTweets(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { q } = req.query;
            
            if (!q) {
                res.redirect('/feed');
                return;
            }
            
            const tweets = await TweetModel.searchTweets(q as string);
            
            res.send(`
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>Twitter Clone - Search Results</title>
                    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/css/bootstrap.min.css" rel="stylesheet">
                    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
                    <style>
                        body { background-color: #f5f8fa; }
                        .tweet-card { border: none; border-radius: 15px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); margin-bottom: 20px; }
                        .profile-img { width: 50px; height: 50px; border-radius: 50%; object-fit: cover; }
                    </style>
                </head>
                <body>
                    <div class="container mt-4">
                        <div class="row">
                            <div class="col-md-8 offset-md-2">
                                <h3 class="mb-4">Search Results for "${q}"</h3>
                                ${tweets.map(tweet => `
                                    <div class="tweet-card card">
                                        <div class="card-body">
                                            <div class="d-flex">
                                                <img src="${tweet.profile_picture}" class="profile-img me-3" alt="Profile">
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
            res.send(`<script>alert('Error searching tweets'); window.location.href='/feed';</script>`);
        }
    }
}
