import { Router } from 'express';
import { AuthController } from '../controllers';

const router = Router();

router.get('/login', AuthController.showLogin);
router.post('/login', AuthController.login);
router.get('/signup', AuthController.showSignup);
router.post('/signup', AuthController.signup);
router.post('/logout', AuthController.logout);
router.get('/forgot-password', AuthController.showForgotPassword);
router.post('/forgot-password', AuthController.forgotPassword);
router.post('/verify-otp', AuthController.verifyOTP);
router.post('/reset-password', AuthController.resetPassword);

export default router;
