import { Router } from 'express';
import { NoteController } from '../controllers/noteController';
import { authMiddleware } from '../middleware/auth';
import { validate, noteValidation } from '../middleware/validation';

const router = Router();

// Все маршруты требуют аутентификации
router.use(authMiddleware);

// Определяем маршруты
router.get('/', NoteController.getAll);
router.get('/stats', NoteController.getStats);
router.get('/:id', NoteController.getById);
router.post('/', validate(noteValidation.create), NoteController.create);
router.put('/:id', validate(noteValidation.update), NoteController.update);
router.delete('/:id', NoteController.delete);

export default router;