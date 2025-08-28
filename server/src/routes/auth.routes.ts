import express from 'express';
import { registerPublicUser, loginUser, registerDriver, getMe } from '../controllers/auth.controller';
import { protect } from '../middleware/auth.middleware';
import { uploadDriverFiles } from '../middleware/upload.middleware';

const router = express.Router();

router.post('/register-public', registerPublicUser);
router.post('/register-driver', uploadDriverFiles, registerDriver);
router.post('/login', loginUser);
router.get('/me', protect, getMe);

export default router;
