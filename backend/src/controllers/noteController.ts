import { Response } from 'express';
import { NoteModel } from '../models/Note';
import { AuthRequest } from '../types';

export class NoteController {
  // Создание заметки
  static async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const note = await NoteModel.create(userId, req.body);
      res.status(201).json(note);
    } catch (error) {
      console.error('Error creating note:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // Получение всех заметок
  static async getAll(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const filter: any = {
        search: req.query.search as string,
        mood: req.query.mood as any,
        tag: req.query.tag as string,
        isArchived: req.query.isArchived === 'true',
        isFavorite: req.query.isFavorite === 'true',
      };

      if (req.query.startDate) {
        filter.startDate = new Date(req.query.startDate as string);
      }
      if (req.query.endDate) {
        filter.endDate = new Date(req.query.endDate as string);
      }

      const notes = await NoteModel.findAll(userId, filter);
      res.json(notes);
    } catch (error) {
      console.error('Error getting notes:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // Получение заметки по ID
  static async getById(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const note = await NoteModel.findById(req.params.id, userId);
      if (!note) {
        res.status(404).json({ error: 'Note not found' });
        return;
      }

      res.json(note);
    } catch (error) {
      console.error('Error getting note:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // Обновление заметки
  static async update(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const note = await NoteModel.update(req.params.id, userId, req.body);
      if (!note) {
        res.status(404).json({ error: 'Note not found' });
        return;
      }

      res.json(note);
    } catch (error) {
      console.error('Error updating note:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // Удаление заметки
  static async delete(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const deleted = await NoteModel.delete(req.params.id, userId);
      if (!deleted) {
        res.status(404).json({ error: 'Note not found' });
        return;
      }

      res.status(204).send();
    } catch (error) {
      console.error('Error deleting note:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // Получение статистики
  static async getStats(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const stats = await NoteModel.getStats(userId);
      res.json(stats);
    } catch (error) {
      console.error('Error getting stats:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}