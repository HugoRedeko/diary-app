import { Note } from '../models/Note';
import { NoteFilter } from '../types';
import { api } from './ApiService';

export class NoteService {
  private notes: Note[] = [];
  private listeners: (() => void)[] = [];

  constructor() {
    // Не загружаем заметки в конструкторе
    // Загрузка будет происходить после авторизации
  }

  subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notifyListeners(): void {
    this.listeners.forEach(listener => listener());
  }

  async refreshNotes(): Promise<void> {
    try {
      const notesData = await api.getNotes();
      this.notes = notesData.map((noteData: any) => {
        return new Note({
          id: noteData.id,
          userId: noteData.userId,
          title: noteData.title,
          content: noteData.content,
          mood: noteData.mood,
          tags: noteData.tags,
          createdAt: new Date(noteData.createdAt),
          updatedAt: new Date(noteData.updatedAt),
          isArchived: noteData.isArchived,
          isFavorite: noteData.isFavorite
        });
      });
      this.notifyListeners();
    } catch (error) {
      console.error('Failed to load notes:', error);
      this.notes = [];
      throw error;
    }
  }

  getAllNotes(filter?: NoteFilter): Note[] {
    let filteredNotes = [...this.notes];
    
    if (filter) {
      if (filter.search) {
        const searchLower = filter.search.toLowerCase();
        filteredNotes = filteredNotes.filter(note => 
          note.title.toLowerCase().includes(searchLower) ||
          note.content.toLowerCase().includes(searchLower)
        );
      }
      
      if (filter.mood) {
        filteredNotes = filteredNotes.filter(note => note.mood === filter.mood);
      }
      
      if (filter.tag) {
        filteredNotes = filteredNotes.filter(note => 
          note.tags?.includes(filter.tag!)
        );
      }

      if (filter.date) {
        filteredNotes = filteredNotes.filter(note => {
          const noteDate = new Date(note.updatedAt);
          return noteDate.toDateString() === filter.date!.toDateString();
        });
      }

      if (filter.month !== undefined && filter.year !== undefined) {
        filteredNotes = filteredNotes.filter(note => {
          const noteDate = new Date(note.updatedAt);
          return noteDate.getMonth() === filter.month && 
                 noteDate.getFullYear() === filter.year;
        });
      }

      if (filter.startDate) {
        filteredNotes = filteredNotes.filter(note => 
          note.updatedAt >= filter.startDate!
        );
      }

      if (filter.endDate) {
        filteredNotes = filteredNotes.filter(note => 
          note.updatedAt <= filter.endDate!
        );
      }
    }
    
    return filteredNotes.sort((a, b) => 
      b.updatedAt.getTime() - a.updatedAt.getTime()
    );
  }

  getNotesByDate(date: Date): Note[] {
    return this.getAllNotes({ date });
  }

  getNote(id: string): Note | undefined {
    return this.notes.find(note => note.id === id);
  }

  async addNote(title: string, content: string, mood?: Note['mood'], tags?: string[]): Promise<Note> {
    try {
      const noteData = await api.createNote({
        title,
        content,
        mood,
        tags
      });
      
      const note = new Note({
        id: noteData.id,
        userId: noteData.userId,
        title: noteData.title,
        content: noteData.content,
        mood: noteData.mood,
        tags: noteData.tags,
        createdAt: new Date(noteData.createdAt),
        updatedAt: new Date(noteData.updatedAt),
        isArchived: noteData.isArchived,
        isFavorite: noteData.isFavorite
      });
      
      this.notes.push(note);
      this.notifyListeners();
      return note;
    } catch (error) {
      console.error('Failed to add note:', error);
      throw error;
    }
  }

  async updateNote(id: string, updates: Partial<Note>): Promise<Note | undefined> {
    try {
      const noteData = await api.updateNote(id, updates);
      const note = this.getNote(id);
      if (note) {
        note.update({
          ...noteData,
          createdAt: new Date(noteData.createdAt),
          updatedAt: new Date(noteData.updatedAt)
        });
        this.notifyListeners();
      }
      return note;
    } catch (error) {
      console.error('Failed to update note:', error);
      throw error;
    }
  }

  async deleteNote(id: string): Promise<boolean> {
    try {
      await api.deleteNote(id);
      const index = this.notes.findIndex(note => note.id === id);
      if (index !== -1) {
        this.notes.splice(index, 1);
        this.notifyListeners();
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to delete note:', error);
      throw error;
    }
  }

  getAllTags(): string[] {
    const tagsSet = new Set<string>();
    this.notes.forEach(note => {
      note.tags?.forEach(tag => tagsSet.add(tag));
    });
    return Array.from(tagsSet).sort();
  }
}