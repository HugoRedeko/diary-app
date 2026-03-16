import { Note } from '../models/Note';
import { NoteService } from '../services/NoteService';

export class NoteModal {
  private modalOverlay: HTMLElement;
  private modal: HTMLElement;
  private modalTitle: HTMLElement;
  private modalContent: HTMLElement;
  private closeBtn: HTMLElement;
  private noteService: NoteService;
  private currentNote: Note | null = null;
  private isEditMode: boolean = false;
  private onNoteUpdated: () => void;

  constructor(noteService: NoteService, onNoteUpdated: () => void) {
    this.noteService = noteService;
    this.onNoteUpdated = onNoteUpdated;
    
    this.modalOverlay = document.getElementById('modal-overlay')!;
    this.modal = document.getElementById('modal')!;
    this.modalTitle = document.getElementById('modal-title')!;
    this.modalContent = document.getElementById('modal-content')!;
    this.closeBtn = document.getElementById('modal-close')!;
    
    this.initEventListeners();
  }

  private initEventListeners(): void {
    // Закрытие по клику на оверлей
    this.modalOverlay.addEventListener('click', (e) => {
      if (e.target === this.modalOverlay) {
        this.close();
      }
    });

    // Закрытие по ESC
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen()) {
        this.close();
      }
    });

    // Закрытие по кнопке
    this.closeBtn.addEventListener('click', () => this.close());
  }

  public open(note: Note): void {
    this.currentNote = note;
    this.isEditMode = false;
    this.render();
    this.modalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden'; // Запрещаем скролл body
  }

  public close(): void {
    this.modalOverlay.classList.remove('active');
    document.body.style.overflow = ''; // Возвращаем скролл
    this.currentNote = null;
  }

  public isOpen(): boolean {
    return this.modalOverlay.classList.contains('active');
  }

  private enableEditMode(): void {
    this.isEditMode = true;
    this.render();
  }

  private disableEditMode(): void {
    this.isEditMode = false;
    this.render();
  }

  private handleSave = (event: Event): void => {
    event.preventDefault();
    
    if (!this.currentNote) return;

    const title = (document.getElementById('modal-note-title') as HTMLInputElement).value;
    const content = (document.getElementById('modal-note-content') as HTMLTextAreaElement).value;
    const mood = (document.getElementById('modal-note-mood') as HTMLSelectElement).value as Note['mood'];
    const tags = (document.getElementById('modal-note-tags') as HTMLInputElement).value
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag);

    this.noteService.updateNote(this.currentNote.id, { title, content, mood, tags });
    this.currentNote = this.noteService.getNote(this.currentNote.id) || null;
    this.onNoteUpdated();
    this.disableEditMode();
  };

  private handleDelete = (): void => {
    if (!this.currentNote) return;
    
    if (confirm('Вы уверены, что хотите удалить эту запись?')) {
      this.noteService.deleteNote(this.currentNote.id);
      this.onNoteUpdated();
      this.close();
    }
  };

  private getMoodOptions(): string {
    const moods: Array<{ value: Note['mood'], label: string }> = [
      { value: 'happy', label: '😊 Счастливый' },
      { value: 'sad', label: '😢 Грустный' },
      { value: 'neutral', label: '😐 Нейтральный' },
      { value: 'excited', label: '🤩 Взволнованный' },
      { value: 'tired', label: '😴 Усталый' }
    ];

    return moods.map(m => 
      `<option value="${m.value}" ${this.currentNote?.mood === m.value ? 'selected' : ''}>${m.label}</option>`
    ).join('');
  }

  private render(): void {
    if (!this.currentNote) return;

    const allTags = this.noteService.getAllTags();
    const currentTags = this.currentNote.tags?.join(', ') || '';

    this.modalTitle.textContent = this.isEditMode ? '✏️ Редактировать запись' : '📖 Просмотр записи';

    if (this.isEditMode) {
      this.modalContent.innerHTML = `
        <form id="modal-note-form">
          <div class="form-group">
            <label for="modal-note-title">Заголовок</label>
            <input 
              type="text" 
              id="modal-note-title" 
              value="${this.currentNote.title.replace(/"/g, '&quot;')}"
              required 
            />
          </div>
          
          <div class="form-group">
            <label for="modal-note-content">Содержание</label>
            <textarea 
              id="modal-note-content" 
              rows="12" 
              required
            >${this.currentNote.content.replace(/</g, '&lt;')}</textarea>
          </div>
          
          <div class="form-group">
            <label for="modal-note-mood">Настроение</label>
            <select id="modal-note-mood">
              <option value="">Не выбрано</option>
              ${this.getMoodOptions()}
            </select>
          </div>
          
          <div class="form-group">
            <label for="modal-note-tags">Теги (через запятую)</label>
            <input 
              type="text" 
              id="modal-note-tags" 
              value="${currentTags.replace(/"/g, '&quot;')}"
              placeholder="например: работа, личное, идеи" 
            />
          </div>
          
          ${allTags.length > 0 ? `
            <div class="popular-tags">
              <span>Популярные теги:</span>
              <div class="tags-container">
                ${allTags.map(tag => 
                  `<span class="tag-selectable" data-tag="${tag}">#${tag}</span>`
                ).join('')}
              </div>
            </div>
          ` : ''}
          
          <div class="modal-actions">
            <button type="submit" class="btn-save">💾 Сохранить</button>
            <button type="button" class="btn-cancel" id="modal-cancel-edit">↩️ Отмена</button>
            <button type="button" class="btn-delete" id="modal-delete-note">🗑️ Удалить</button>
          </div>
        </form>
      `;
    } else {
      this.modalContent.innerHTML = `
        <div class="note-view">
          <div class="note-view-header">
            <h2 class="note-view-title">${this.currentNote.title || 'Без названия'}</h2>
            <div class="note-view-meta">
              <span class="note-view-date">📅 ${this.currentNote.getFormattedDate()}</span>
              ${this.currentNote.mood ? `
                <span class="note-view-mood mood-${this.currentNote.mood}">
                  ${this.currentNote.getMoodInRussian()}
                </span>
              ` : ''}
            </div>
          </div>
          
          <div class="note-view-content">
            ${this.currentNote.content.split('\n').map(paragraph => 
              paragraph ? `<p>${paragraph}</p>` : '<br>'
            ).join('')}
          </div>
          
          ${this.currentNote.tags && this.currentNote.tags.length > 0 ? `
            <div class="note-view-tags">
              ${this.currentNote.tags.map(tag => `<span class="tag">#${tag}</span>`).join('')}
            </div>
          ` : ''}
          
          <div class="modal-actions">
            <button class="btn-edit" id="modal-edit-note">✏️ Редактировать</button>
            <button class="btn-delete" id="modal-delete-note">🗑️ Удалить</button>
          </div>
        </div>
      `;
    }

    this.attachFormListeners();
  }

  private attachFormListeners(): void {
    if (this.isEditMode) {
      const form = document.getElementById('modal-note-form');
      form?.addEventListener('submit', this.handleSave);

      const cancelBtn = document.getElementById('modal-cancel-edit');
      cancelBtn?.addEventListener('click', () => this.disableEditMode());

      const deleteBtn = document.getElementById('modal-delete-note');
      deleteBtn?.addEventListener('click', this.handleDelete);

      // Теги
      const tagSelectables = this.modalContent.querySelectorAll('.tag-selectable');
      tagSelectables.forEach(el => {
        el.addEventListener('click', (e) => {
          const tag = (e.target as HTMLElement).getAttribute('data-tag');
          const tagsInput = document.getElementById('modal-note-tags') as HTMLInputElement;
          if (tag && tagsInput) {
            const currentTags = tagsInput.value.split(',').map(t => t.trim()).filter(t => t);
            if (!currentTags.includes(tag)) {
              currentTags.push(tag);
              tagsInput.value = currentTags.join(', ');
            }
          }
        });
      });
    } else {
      const editBtn = document.getElementById('modal-edit-note');
      editBtn?.addEventListener('click', () => this.enableEditMode());

      const deleteBtn = document.getElementById('modal-delete-note');
      deleteBtn?.addEventListener('click', this.handleDelete);
    }
  }
}