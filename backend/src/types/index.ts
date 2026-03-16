import { Request } from 'express';

export interface User {
  id: string;
  email: string;
  name?: string;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Note {
  id: string;
  userId: string;
  title: string;
  content: string;
  mood?: 'happy' | 'sad' | 'neutral' | 'excited' | 'tired';
  tags?: string[];
  createdAt: Date;
  updatedAt: Date;
  isArchived: boolean;
  isFavorite: boolean;
}

export interface Tag {
  id: string;
  userId: string;
  name: string;
  color: string;
  createdAt: Date;
}

export interface CreateNoteDTO {
  title: string;
  content: string;
  mood?: Note['mood'];
  tags?: string[];
  isFavorite?: boolean;
}

export interface UpdateNoteDTO {
  title?: string;
  content?: string;
  mood?: Note['mood'];
  tags?: string[];
  isArchived?: boolean;
  isFavorite?: boolean;
}

export interface NoteFilter {
  search?: string;
  mood?: Note['mood'];
  tag?: string;
  startDate?: Date;
  endDate?: Date;
  isArchived?: boolean;
  isFavorite?: boolean;
}

// Расширяем интерфейс Request из Express
export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
  };
}