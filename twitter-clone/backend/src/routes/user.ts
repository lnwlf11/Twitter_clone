import { Router } from 'express';
import { UserController } from '../controllers';
import { verifyToken, uploadProfile } from '../middleware';

const router = Router();

router.get('/:username', UserController.showProfile);
router.post('/:username/follow', verifyToken, UserController.followUser);
router.get('/search', verifyToken, UserController.searchUsers);

export default router;
