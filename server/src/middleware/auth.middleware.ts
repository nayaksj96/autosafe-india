import jwt from 'jsonwebtoken';
import asyncHandler from 'express-async-handler';
import { Request, Response, NextFunction } from 'express';
import User, { IUser } from '../models/User.model';
import Driver, { IDriver } from '../models/Driver.model';

interface DecodedToken {
  id: string;
  iat: number;
  exp: number;
}

export const protect = asyncHandler(async (req: any, res: Response, next: NextFunction) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as DecodedToken;

      // Check both User and Driver collections
      let user: IUser | IDriver | null = await User.findById(decoded.id).select('-password');
      if (!user) {
          user = await Driver.findById(decoded.id).select('-password');
      }

      if (user) {
        req.user = user;
        next();
      } else {
         res.status(401);
         throw new Error('Not authorized, user not found');
      }

    } catch (error) {
      console.error(error);
      res.status(401);
      throw new Error('Not authorized, token failed');
    }
  }

  if (!token) {
    res.status(401);
    throw new Error('Not authorized, no token');
  }
});

export const admin = (req: any, res: Response, next: NextFunction) => {
  if (req.user && req.user.role === 'Admin') {
    next();
  } else {
    res.status(403);
    throw new Error('Not authorized as an admin');
  }
};
