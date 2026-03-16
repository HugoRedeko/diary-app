import { body, validationResult } from 'express-validator';
import { Request, Response, NextFunction } from 'express';

export const validate = (validations: any[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    await Promise.all(validations.map(validation => validation.run(req)));

    const errors = validationResult(req);
    if (errors.isEmpty()) {
      return next();
    }

    res.status(400).json({ errors: errors.array() });
  };
};

export const noteValidation = {
  create: [
    body('title').notEmpty().withMessage('Title is required').trim(),
    body('content').optional().trim(),
    body('mood').optional().isIn(['happy', 'sad', 'neutral', 'excited', 'tired']),
    body('tags').optional().isArray(),
    body('isFavorite').optional().isBoolean(),
  ],
  update: [
    body('title').optional().trim(),
    body('content').optional().trim(),
    body('mood').optional().isIn(['happy', 'sad', 'neutral', 'excited', 'tired']),
    body('tags').optional().isArray(),
    body('isArchived').optional().isBoolean(),
    body('isFavorite').optional().isBoolean(),
  ],
};

export const authValidation = {
  register: [
    body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('name').optional().trim(),
  ],
  login: [
    body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required'),
  ],
};