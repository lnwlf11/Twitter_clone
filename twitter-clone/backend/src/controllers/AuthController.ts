import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { UserModel, OTPModel } from '../models';
import { AuthRequest } from '../types';

export class AuthController {
    static showLogin(req: Request, res: Response): void {
        const token = req.cookies.token;
        if (token) {
            try {
                jwt.verify(token, process.env.JWT_SECRET as string);
                res.redirect('/feed');
                return;
            } catch (error) {
                res.clearCookie('token');
            }
        }
        res.send(`
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Twitter Clone - Login</title>
                <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/css/bootstrap.min.css" rel="stylesheet">
                <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
                <style>
                    body { background-color: #f5f8fa; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
                    .card { border: none; border-radius: 15px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
                    .btn-primary { background-color: #1DA1F2; border-color: #1DA1F2; border-radius: 50px; padding: 8px 20px; font-weight: bold; }
                    .btn-primary:hover { background-color: #0c85d0; border-color: #0c85d0; }
                </style>
            </head>
            <body>
                <div class="container mt-5">
                    <div class="row justify-content-center">
                        <div class="col-md-6">
                            <div class="card">
                                <div class="card-body">
                                    <h2 class="text-center mb-4"><i class="fab fa-twitter text-primary"></i> Twitter Clone</h2>
                                    <h4 class="text-center mb-4">Login</h4>
                                    <form action="/auth/login" method="POST">
                                        <div class="mb-3">
                                            <label for="email" class="form-label">Email</label>
                                            <input type="email" class="form-control" id="email" name="email" required>
                                        </div>
                                        <div class="mb-3">
                                            <label for="password" class="form-label">Password</label>
                                            <input type="password" class="form-control" id="password" name="password" required>
                                        </div>
                                        <div class="mb-3 form-check">
                                            <input type="checkbox" class="form-check-input" id="rememberMe" name="rememberMe">
                                            <label class="form-check-label" for="rememberMe">Remember Me</label>
                                        </div>
                                        <button type="submit" class="btn btn-primary w-100">Login</button>
                                    </form>
                                    <div class="mt-3 text-center">
                                        <a href="/auth/forgot-password">Forgot Password?</a><br>
                                        <a href="/auth/signup">Don't have an account? Sign up</a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/js/bootstrap.bundle.min.js"></script>
            </body>
            </html>
        `);
    }

    static async login(req: Request, res: Response): Promise<void> {
        try {
            const { email, password, rememberMe } = req.body;
            
            const user = await UserModel.findByEmail(email);
            if (!user) {
                return res.send(`
                    <script>alert('Invalid email or password'); window.location.href='/auth/login';</script>
                `);
            }
            
            const isValidPassword = await UserModel.verifyPassword(user, password);
            if (!isValidPassword) {
                return res.send(`
                    <script>alert('Invalid email or password'); window.location.href='/auth/login';</script>
                `);
            }
            
            const expiresIn = rememberMe ? '30d' : '7d';
            const token = jwt.sign(
                { userId: user.id, email: user.email },
                process.env.JWT_SECRET as string,
                { expiresIn }
            );
            
            const cookieMaxAge = rememberMe ? 30 * 24 * 60 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000;
            res.cookie('token', token, { httpOnly: true, maxAge: cookieMaxAge });
            
            res.redirect('/feed');
        } catch (error) {
            console.error(error);
            res.send(`<script>alert('An error occurred'); window.location.href='/auth/login';</script>`);
        }
    }

    static showSignup(req: Request, res: Response): void {
        res.send(`
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Twitter Clone - Sign Up</title>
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
                                    <h2 class="text-center mb-4"><i class="fab fa-twitter text-primary"></i> Twitter Clone</h2>
                                    <h4 class="text-center mb-4">Sign Up</h4>
                                    <form action="/auth/signup" method="POST">
                                        <div class="mb-3">
                                            <label for="full_name" class="form-label">Full Name</label>
                                            <input type="text" class="form-control" id="full_name" name="full_name" required>
                                        </div>
                                        <div class="mb-3">
                                            <label for="username" class="form-label">Username</label>
                                            <input type="text" class="form-control" id="username" name="username" required>
                                        </div>
                                        <div class="mb-3">
                                            <label for="email" class="form-label">Email</label>
                                            <input type="email" class="form-control" id="email" name="email" required>
                                        </div>
                                        <div class="mb-3">
                                            <label for="password" class="form-label">Password</label>
                                            <input type="password" class="form-control" id="password" name="password" required minlength="6">
                                        </div>
                                        <div class="mb-3">
                                            <label for="bio" class="form-label">Bio (Optional)</label>
                                            <textarea class="form-control" id="bio" name="bio" rows="3"></textarea>
                                        </div>
                                        <button type="submit" class="btn btn-primary w-100">Sign Up</button>
                                    </form>
                                    <div class="mt-3 text-center">
                                        <a href="/auth/login">Already have an account? Login</a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/js/bootstrap.bundle.min.js"></script>
            </body>
            </html>
        `);
    }

    static async signup(req: Request, res: Response): Promise<void> {
        try {
            const { username, email, password, full_name, bio, timezone } = req.body;
            
            const existingUsername = await UserModel.findByUsername(username);
            if (existingUsername) {
                return res.send(`<script>alert('Username already taken'); window.location.href='/auth/signup';</script>`);
            }
            
            const existingEmail = await UserModel.findByEmail(email);
            if (existingEmail) {
                return res.send(`<script>alert('Email already registered'); window.location.href='/auth/signup';</script>`);
            }
            
            const userId = await UserModel.create({
                username,
                email,
                password,
                full_name,
                bio: bio || null,
                timezone: timezone || 'UTC'
            });
            
            const token = jwt.sign(
                { userId, email },
                process.env.JWT_SECRET as string,
                { expiresIn: '7d' }
            );
            
            res.cookie('token', token, { httpOnly: true, maxAge: 7 * 24 * 60 * 60 * 1000 });
            res.redirect('/feed');
        } catch (error) {
            console.error(error);
            res.send(`<script>alert('An error occurred'); window.location.href='/auth/signup';</script>`);
        }
    }

    static logout(req: Request, res: Response): void {
        res.clearCookie('token');
        res.redirect('/auth/login');
    }

    static showForgotPassword(req: Request, res: Response): void {
        res.send(`
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Forgot Password</title>
                <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/css/bootstrap.min.css" rel="stylesheet">
                <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
            </head>
            <body>
                <div class="container mt-5">
                    <div class="row justify-content-center">
                        <div class="col-md-6">
                            <div class="card">
                                <div class="card-body">
                                    <h4 class="text-center mb-4">Forgot Password</h4>
                                    <p class="text-center">Enter your email address to reset your password.</p>
                                    <form action="/auth/forgot-password" method="POST">
                                        <div class="mb-3">
                                            <label for="email" class="form-label">Email</label>
                                            <input type="email" class="form-control" id="email" name="email" required>
                                        </div>
                                        <button type="submit" class="btn btn-primary w-100">Send OTP</button>
                                    </form>
                                    <div class="mt-3 text-center">
                                        <a href="/auth/login">Back to Login</a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </body>
            </html>
        `);
    }

    static async forgotPassword(req: Request, res: Response): Promise<void> {
        try {
            const { email } = req.body;
            const user = await UserModel.findByEmail(email);
            
            if (!user) {
                return res.send(`<script>alert('Email not found'); window.location.href='/auth/forgot-password';</script>`);
            }
            
            const otp = await OTPModel.generateOTP(email);
            console.log(`OTP for ${email}: ${otp}`);
            
            res.send(`
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>Verify OTP</title>
                    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/css/bootstrap.min.css" rel="stylesheet">
                </head>
                <body>
                    <div class="container mt-5">
                        <div class="row justify-content-center">
                            <div class="col-md-6">
                                <div class="card">
                                    <div class="card-body">
                                        <h4 class="text-center mb-4">Verify OTP</h4>
                                        <p class="text-center">OTP has been sent to your email. Check console for development.</p>
                                        <form action="/auth/verify-otp" method="POST">
                                            <input type="hidden" name="email" value="${email}">
                                            <div class="mb-3">
                                                <label for="otp" class="form-label">Enter OTP</label>
                                                <input type="text" class="form-control" id="otp" name="otp" required maxlength="6">
                                            </div>
                                            <button type="submit" class="btn btn-primary w-100">Verify</button>
                                        </form>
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
            res.send(`<script>alert('An error occurred'); window.location.href='/auth/forgot-password';</script>`);
        }
    }

    static async verifyOTP(req: Request, res: Response): Promise<void> {
        try {
            const { email, otp } = req.body;
            
            const isValid = await OTPModel.verifyOTP(email, otp);
            if (!isValid) {
                return res.send(`<script>alert('Invalid or expired OTP'); window.location.href='/auth/forgot-password';</script>`);
            }
            
            res.send(`
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>Reset Password</title>
                    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/css/bootstrap.min.css" rel="stylesheet">
                </head>
                <body>
                    <div class="container mt-5">
                        <div class="row justify-content-center">
                            <div class="col-md-6">
                                <div class="card">
                                    <div class="card-body">
                                        <h4 class="text-center mb-4">Reset Password</h4>
                                        <form action="/auth/reset-password" method="POST">
                                            <input type="hidden" name="email" value="${email}">
                                            <div class="mb-3">
                                                <label for="newPassword" class="form-label">New Password</label>
                                                <input type="password" class="form-control" id="newPassword" name="newPassword" required minlength="6">
                                            </div>
                                            <div class="mb-3">
                                                <label for="confirmPassword" class="form-label">Confirm Password</label>
                                                <input type="password" class="form-control" id="confirmPassword" name="confirmPassword" required>
                                            </div>
                                            <button type="submit" class="btn btn-primary w-100">Reset Password</button>
                                        </form>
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
            res.send(`<script>alert('An error occurred'); window.location.href='/auth/forgot-password';</script>`);
        }
    }

    static async resetPassword(req: Request, res: Response): Promise<void> {
        try {
            const { email, newPassword, confirmPassword } = req.body;
            
            if (newPassword !== confirmPassword) {
                return res.send(`<script>alert('Passwords do not match'); window.location.href='/auth/forgot-password';</script>`);
            }
            
            const user = await UserModel.findByEmail(email);
            if (!user) {
                return res.send(`<script>alert('User not found'); window.location.href='/auth/forgot-password';</script>`);
            }
            
            await UserModel.updatePassword(user.id, newPassword);
            
            res.send(`
                <script>
                    alert('Password reset successfully');
                    window.location.href='/auth/login';
                </script>
            `);
        } catch (error) {
            console.error(error);
            res.send(`<script>alert('An error occurred'); window.location.href='/auth/forgot-password';</script>`);
        }
    }
}
