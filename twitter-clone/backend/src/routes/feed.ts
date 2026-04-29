import { Router } from 'express';
import { FeedController } from '../controllers';
import { verifyToken } from '../middleware';

const router = Router();

router.get('/', verifyToken, FeedController.showFeed);

export default router;
