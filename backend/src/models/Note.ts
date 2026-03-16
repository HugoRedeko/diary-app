import pool from '../config/database';
import { Note, CreateNoteDTO, UpdateNoteDTO, NoteFilter } from '../types';

export class NoteModel {
  // Создание заметки
  static async create(userId: string, data: CreateNoteDTO): Promise<Note> {
    const { title, content, mood, tags, isFavorite } = data;
    
    const query = `
      INSERT INTO notes (user_id, title, content, mood, tags, is_favorite)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, user_id as "userId", title, content, mood, tags, 
                created_at as "createdAt", updated_at as "updatedAt",
                is_archived as "isArchived", is_favorite as "isFavorite"
    `;
    
    const values = [userId, title, content || '', mood || null, tags || [], isFavorite || false];
    
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  // Получение заметки по ID
  static async findById(id: string, userId: string): Promise<Note | null> {
    const query = `
      SELECT id, user_id as "userId", title, content, mood, tags,
             created_at as "createdAt", updated_at as "updatedAt",
             is_archived as "isArchived", is_favorite as "isFavorite"
      FROM notes
      WHERE id = $1 AND user_id = $2
    `;
    
    const result = await pool.query(query, [id, userId]);
    return result.rows[0] || null;
  }

  // Получение всех заметок пользователя с фильтрацией
  static async findAll(userId: string, filter: NoteFilter = {}): Promise<Note[]> {
    let query = `
      SELECT id, user_id as "userId", title, content, mood, tags,
             created_at as "createdAt", updated_at as "updatedAt",
             is_archived as "isArchived", is_favorite as "isFavorite"
      FROM notes
      WHERE user_id = $1
    `;
    
    const values: any[] = [userId];
    let paramCount = 1;

    if (filter.search) {
      paramCount++;
      query += ` AND (title ILIKE $${paramCount} OR content ILIKE $${paramCount})`;
      values.push(`%${filter.search}%`);
    }

    if (filter.mood) {
      paramCount++;
      query += ` AND mood = $${paramCount}`;
      values.push(filter.mood);
    }

    if (filter.tag) {
      paramCount++;
      query += ` AND $${paramCount} = ANY(tags)`;
      values.push(filter.tag);
    }

    if (filter.startDate) {
      paramCount++;
      query += ` AND created_at >= $${paramCount}`;
      values.push(filter.startDate);
    }

    if (filter.endDate) {
      paramCount++;
      query += ` AND created_at <= $${paramCount}`;
      values.push(filter.endDate);
    }

    if (filter.isArchived !== undefined) {
      paramCount++;
      query += ` AND is_archived = $${paramCount}`;
      values.push(filter.isArchived);
    }

    if (filter.isFavorite !== undefined) {
      paramCount++;
      query += ` AND is_favorite = $${paramCount}`;
      values.push(filter.isFavorite);
    }

    query += ` ORDER BY updated_at DESC`;

    const result = await pool.query(query, values);
    return result.rows;
  }

  // Обновление заметки
  static async update(id: string, userId: string, data: UpdateNoteDTO): Promise<Note | null> {
    const updates: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (data.title !== undefined) {
      updates.push(`title = $${paramCount}`);
      values.push(data.title);
      paramCount++;
    }
    if (data.content !== undefined) {
      updates.push(`content = $${paramCount}`);
      values.push(data.content);
      paramCount++;
    }
    if (data.mood !== undefined) {
      updates.push(`mood = $${paramCount}`);
      values.push(data.mood);
      paramCount++;
    }
    if (data.tags !== undefined) {
      updates.push(`tags = $${paramCount}`);
      values.push(data.tags);
      paramCount++;
    }
    if (data.isArchived !== undefined) {
      updates.push(`is_archived = $${paramCount}`);
      values.push(data.isArchived);
      paramCount++;
    }
    if (data.isFavorite !== undefined) {
      updates.push(`is_favorite = $${paramCount}`);
      values.push(data.isFavorite);
      paramCount++;
    }

    if (updates.length === 0) return null;

    const query = `
      UPDATE notes
      SET ${updates.join(', ')}
      WHERE id = $${paramCount} AND user_id = $${paramCount + 1}
      RETURNING id, user_id as "userId", title, content, mood, tags,
                created_at as "createdAt", updated_at as "updatedAt",
                is_archived as "isArchived", is_favorite as "isFavorite"
    `;
    
    values.push(id, userId);
    
    const result = await pool.query(query, values);
    return result.rows[0] || null;
  }

  // Удаление заметки
  static async delete(id: string, userId: string): Promise<boolean> {
    const query = 'DELETE FROM notes WHERE id = $1 AND user_id = $2 RETURNING id';
    const result = await pool.query(query, [id, userId]);
    return result.rowCount !== null && result.rowCount > 0;
  }

  // Получение статистики
  static async getStats(userId: string): Promise<any> {
    const query = `
      SELECT 
        COUNT(*) as total,
        COUNT(CASE WHEN is_favorite THEN 1 END) as favorites,
        COUNT(CASE WHEN is_archived THEN 1 END) as archived,
        COUNT(DISTINCT DATE(created_at)) as days_with_notes
      FROM notes
      WHERE user_id = $1
    `;
    
    const result = await pool.query(query, [userId]);
    return result.rows[0] || {
      total: 0,
      favorites: 0,
      archived: 0,
      days_with_notes: 0
    };
  }
}