import { Router } from 'express';
import { AuthController } from '../controllers/authController';
import { authMiddleware } from '../middleware/auth';
import { validate, authValidation } from '../middleware/validation';

const router = Router();

// Публичные маршруты
router.post('/register', validate(authValidation.register), AuthController.register);
router.post('/login', validate(authValidation.login), AuthController.login);

// Защищенные маршруты
router.get('/me', authMiddleware, AuthController.me);

export default router;