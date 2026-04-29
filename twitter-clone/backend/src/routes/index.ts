import { Router } from 'express';
import authRoutes from './auth';
import tweetRoutes from './tweet';
import userRoutes from './user';
import feedRoutes from './feed';
import searchRoutes from './search';
import profileRoutes from './profile';

const router = Router();

router.use('/auth', authRoutes);
router.use('/tweet', tweetRoutes);
router.use('/user', userRoutes);
router.use('/feed', feedRoutes);
router.use('/search', searchRoutes);
router.use('/profile', profileRoutes);

export default router;
