export interface Note {
  id: string;
  userId?: string;
  title: string;
  content: string;
  mood?: 'happy' | 'sad' | 'neutral' | 'excited' | 'tired';
  tags?: string[];
  createdAt: Date;
  updatedAt: Date;
  isArchived?: boolean;
  isFavorite?: boolean;
}

export interface NoteFilter {
  search?: string;
  mood?: Note['mood'];
  tag?: string;
  date?: Date;
  month?: number;
  year?: number;
  startDate?: Date;
  endDate?: Date;
  isArchived?: boolean;
  isFavorite?: boolean;
}

export interface DayWithNotes {
  date: Date;
  notes: Note[];
  hasNotes: boolean;
  isCurrentMonth: boolean;
}

export interface User {
  id: string;
  email: string;
  name?: string;
  token?: string;
}

export interface NoteStats {
  total: number;
  favorites: number;
  archived: number;
  days_with_notes: number;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface ApiError {
  error: string;
  status?: number;
}