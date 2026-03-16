import { Note as NoteType } from '../types';

export class Note implements NoteType {
  id: string;
  userId?: string;
  title: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  mood?: 'happy' | 'sad' | 'neutral' | 'excited' | 'tired';
  tags?: string[];
  isArchived?: boolean;
  isFavorite?: boolean;

  constructor(data: Partial<NoteType>) {
    this.id = data.id || this.generateId();
    this.userId = data.userId;
    this.title = data.title || '';
    this.content = data.content || '';
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
    this.mood = data.mood || 'neutral';
    this.tags = data.tags || [];
    this.isArchived = data.isArchived || false;
    this.isFavorite = data.isFavorite || false;
  }

  generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  update(data: Partial<NoteType>): void {
    if (data.title !== undefined) this.title = data.title;
    if (data.content !== undefined) this.content = data.content;
    if (data.mood !== undefined) this.mood = data.mood;
    if (data.tags !== undefined) this.tags = data.tags;
    if (data.isArchived !== undefined) this.isArchived = data.isArchived;
    if (data.isFavorite !== undefined) this.isFavorite = data.isFavorite;
    this.updatedAt = new Date();
  }

  getPreview(maxLength: number = 100): string {
    if (!this.content) return '...';
    return this.content.length > maxLength 
      ? this.content.substring(0, maxLength) + '...' 
      : this.content;
  }

  getFormattedDate(): string {
    return this.updatedAt.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getMoodInRussian(): string {
    const moodMap: Record<string, string> = {
      'happy': 'счастливый',
      'sad': 'грустный',
      'neutral': 'нейтральный',
      'excited': 'взволнованный',
      'tired': 'усталый'
    };
    return this.mood ? moodMap[this.mood] : 'нейтральный';
  }
}