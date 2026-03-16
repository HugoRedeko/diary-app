import { Note } from '../models/Note';
import { NoteService } from '../services/NoteService';

export class NoteList {
  private container: HTMLElement;
  private noteService: NoteService;
  private onNoteSelect: (note: Note) => void;
  private currentFilter: string = '';
  private selectedDate: Date | null = null;

  constructor(containerId: string, noteService: NoteService, onNoteSelect: (note: Note) => void) {
    this.container = document.getElementById(containerId)!;
    this.noteService = noteService;
    this.onNoteSelect = onNoteSelect;
    
    this.noteService.subscribe(() => this.render());
    this.render();
  }

  public filterByDate(date: Date | null): void {
    this.selectedDate = date;
    this.render();
  }

  public clearDateFilter(): void {
    this.selectedDate = null;
    this.render();
  }

  private handleSearch = (event: Event): void => {
    const input = event.target as HTMLInputElement;
    this.currentFilter = input.value;
    this.render();
  };

  private clearFilters(): void {
    this.currentFilter = '';
    this.selectedDate = null;
    this.render();
  }

  private getMoodEmoji(mood?: string): string {
    const moodMap: Record<string, string> = {
      'happy': '😊',
      'sad': '😢',
      'neutral': '😐',
      'excited': '🤩',
      'tired': '😴'
    };
    return mood ? moodMap[mood] || '' : '';
  }

  private renderNotes(notes: Note[]): string {
    if (notes.length === 0) {
      return '<div class="no-notes">📭 Нет записей</div>';
    }

    return notes.map(note => `
      <div class="note-item" data-id="${note.id}">
        <h3>${note.title || 'Без названия'}</h3>
        <p class="preview">${note.getPreview(100)}</p>
        <div class="note-meta">
          <span class="date">📅 ${note.getFormattedDate()}</span>
          ${note.mood ? `<span class="mood" title="${note.getMoodInRussian()}">${this.getMoodEmoji(note.mood)}</span>` : ''}
        </div>
        ${note.tags && note.tags.length > 0 ? `
          <div class="tags">
            ${note.tags.map(tag => `<span class="tag">#${tag}</span>`).join('')}
          </div>
        ` : ''}
      </div>
    `).join('');
  }

  render(): void {
    const filter: any = {};
    
    if (this.currentFilter) {
      filter.search = this.currentFilter;
    }
    
    if (this.selectedDate) {
      filter.date = this.selectedDate;
    }
    
    const notes = this.noteService.getAllNotes(
      Object.keys(filter).length > 0 ? filter : undefined
    );
    
    const dateFilterText = this.selectedDate 
      ? this.selectedDate.toLocaleDateString('ru-RU', { 
          day: 'numeric', 
          month: 'long', 
          year: 'numeric' 
        })
      : null;

    const totalNotes = this.noteService.getAllNotes().length;

    this.container.innerHTML = `
      <div class="notes-list-container">
        <div class="notes-header">
          <div class="notes-header-top">
            <h2>📋 Мои записи <span class="total-count">(${totalNotes})</span></h2>
            ${(this.currentFilter || this.selectedDate) ? `
              <button class="clear-filters-btn" title="Очистить фильтры">✕</button>
            ` : ''}
          </div>
          
          ${dateFilterText ? `
            <div class="active-filter">
              <span class="filter-badge">
                📅 ${dateFilterText}
                <span class="remove-filter" title="Убрать фильтр по дате">✕</span>
              </span>
            </div>
          ` : ''}
          
          <input 
            type="text" 
            class="search-input" 
            placeholder="🔍 Поиск по записям..." 
            value="${this.currentFilter}"
          />
        </div>
        
        <div class="notes-scroll">
          ${this.renderNotes(notes)}
        </div>
      </div>
    `;

    const searchInput = this.container.querySelector('.search-input');
    searchInput?.addEventListener('input', this.handleSearch);

    const clearFiltersBtn = this.container.querySelector('.clear-filters-btn');
    clearFiltersBtn?.addEventListener('click', () => this.clearFilters());

    const removeDateFilter = this.container.querySelector('.remove-filter');
    removeDateFilter?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.clearDateFilter();
    });

    const noteItems = this.container.querySelectorAll('.note-item');
    noteItems.forEach(item => {
      item.addEventListener('click', () => {
        const id = item.getAttribute('data-id');
        if (id) {
          const note = this.noteService.getNote(id);
          if (note) {
            this.onNoteSelect(note);
          }
        }
      });
    });
  }
}