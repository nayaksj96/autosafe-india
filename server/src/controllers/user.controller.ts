import asyncHandler from 'express-async-handler';
import { Request, Response } from 'express';
import User from '../models/User.model';

// @desc    Get all public users
// @route   GET /api/users/public
// @access  Private/Admin
export const getPublicUsers = asyncHandler(async (req: Request, res: Response) => {
    const users = await User.find({ role: 'Public' });
    res.json(users);
});
