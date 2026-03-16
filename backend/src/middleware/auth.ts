import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AuthRequest } from '../types';

export const authMiddleware = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.header('Authorization');
    console.log('Auth header:', authHeader); // Добавим логирование
    
    const token = authHeader?.replace('Bearer ', '');

    if (!token) {
      console.log('No token provided');
      res.status(401).json({ error: 'Please authenticate' });
      return;
    }

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      console.log('JWT_SECRET not configured');
      res.status(500).json({ error: 'Server configuration error' });
      return;
    }

    const decoded = jwt.verify(token, jwtSecret) as {
      id: string;
      email: string;
    };

    console.log('Token decoded:', decoded);
    req.user = decoded;
    next();
  } catch (error) {
    console.log('Auth error:', error);
    res.status(401).json({ error: 'Please authenticate' });
  }
};