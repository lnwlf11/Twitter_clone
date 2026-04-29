import { Router } from 'express';
import { UserController } from '../controllers';
import { verifyToken, uploadProfile } from '../middleware';

const router = Router();

router.get('/edit', verifyToken, UserController.showEditProfile);
router.post('/edit', verifyToken, uploadProfile, UserController.updateProfile);

export default router;
