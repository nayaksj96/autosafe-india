import express from 'express';
import { getPublicUsers } from '../controllers/user.controller';
import { protect, admin } from '../middleware/auth.middleware';

const router = express.Router();

router.get('/public', protect, admin, getPublicUsers);

export default router;
