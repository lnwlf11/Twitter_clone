import { Router } from 'express';
import { TweetController } from '../controllers';
import { verifyToken, uploadTweetImage } from '../middleware';

const router = Router();

router.post('/create', verifyToken, uploadTweetImage, TweetController.createTweet);
router.delete('/:tweetId/delete', verifyToken, TweetController.deleteTweet);
router.post('/:tweetId/like', verifyToken, TweetController.likeTweet);
router.post('/:tweetId/comment', verifyToken, TweetController.addComment);
router.get('/:tweetId', TweetController.showTweet);

export default router;
