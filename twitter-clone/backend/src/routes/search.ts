import { Router } from 'express';
import { TweetController, UserController } from '../controllers';
import { verifyToken } from '../middleware';

const router = Router();

router.get('/tweets', verifyToken, TweetController.searchTweets);
router.get('/users', verifyToken, UserController.searchUsers);

export default router;
