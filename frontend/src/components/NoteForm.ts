import { Note } from '../models/Note';
import { NoteService } from '../services/NoteService';

export class NoteForm {
  private container: HTMLElement;
  private noteService: NoteService;
  private currentNoteId: string | null = null;
  private onNoteSaved: () => void;

  constructor(containerId: string, noteService: NoteService, onNoteSaved: () => void) {
    this.container = document.getElementById(containerId)!;
    this.noteService = noteService;
    this.onNoteSaved = onNoteSaved;
    
    this.render();
  }

  private validateForm(title: string, content: string): { isValid: boolean; message: string } {
    if (!title.trim()) {
      return { isValid: false, message: 'Пожалуйста, введите заголовок записи' };
    }
    
    if (!content.trim()) {
      return { isValid: false, message: 'Пожалуйста, введите содержание записи' };
    }
    
    return { isValid: true, message: '' };
  }

  private showNotification(message: string, type: 'error' | 'success' | 'info' = 'error'): void {
    // Создаем или получаем контейнер для уведомлений
    let notificationContainer = document.getElementById('notification-container');
    if (!notificationContainer) {
      notificationContainer = document.createElement('div');
      notificationContainer.id = 'notification-container';
      notificationContainer.className = 'notification-container';
      document.body.appendChild(notificationContainer);
    }

    // Создаем уведомление
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
      <span class="notification-icon">${type === 'error' ? '❌' : type === 'success' ? '✅' : 'ℹ️'}</span>
      <span class="notification-message">${message}</span>
    `;

    notificationContainer.appendChild(notification);

    // Удаляем через 3 секунды
    setTimeout(() => {
      notification.classList.add('fade-out');
      setTimeout(() => {
        notification.remove();
      }, 300);
    }, 3000);
  }

  private handleSubmit = (event: Event): void => {
    event.preventDefault();
    
    const title = (document.getElementById('note-title') as HTMLInputElement).value;
    const content = (document.getElementById('note-content') as HTMLTextAreaElement).value;
    const moodSelect = document.getElementById('note-mood') as HTMLSelectElement;
    let mood = moodSelect.value as Note['mood'];
    const tags = (document.getElementById('note-tags') as HTMLInputElement).value
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag);

    // Валидация
    const validation = this.validateForm(title, content);
    if (!validation.isValid) {
      this.showNotification(validation.message, 'error');
      
      // Подсвечиваем незаполненные поля
      if (!title.trim()) {
        document.getElementById('note-title')?.classList.add('error');
      }
      if (!content.trim()) {
        document.getElementById('note-content')?.classList.add('error');
      }
      return;
    }

    // Если настроение не выбрано, ставим 'neutral'
    if (!mood) {
      mood = 'neutral';
      moodSelect.value = 'neutral';
    }

    if (this.currentNoteId) {
      this.noteService.updateNote(this.currentNoteId, { title, content, mood, tags });
      this.showNotification('Запись успешно обновлена!', 'success');
    } else {
      this.noteService.addNote(title, content, mood, tags);
      this.showNotification('Запись успешно создана!', 'success');
    }

    this.resetForm();
    this.onNoteSaved();
  };

  private resetForm(): void {
    this.currentNoteId = null;
    const form = document.getElementById('note-form') as HTMLFormElement;
    form?.reset();
    
    const titleEl = document.getElementById('note-title') as HTMLInputElement;
    const contentEl = document.getElementById('note-content') as HTMLTextAreaElement;
    const moodEl = document.getElementById('note-mood') as HTMLSelectElement;
    const tagsEl = document.getElementById('note-tags') as HTMLInputElement;
    
    if (titleEl) {
      titleEl.value = '';
      titleEl.classList.remove('error');
    }
    if (contentEl) {
      contentEl.value = '';
      contentEl.classList.remove('error');
    }
    if (moodEl) moodEl.value = '';
    if (tagsEl) tagsEl.value = '';
  }

  loadNote(note: Note): void {
    this.currentNoteId = note.id;
    
    const titleEl = document.getElementById('note-title') as HTMLInputElement;
    const contentEl = document.getElementById('note-content') as HTMLTextAreaElement;
    const moodEl = document.getElementById('note-mood') as HTMLSelectElement;
    const tagsEl = document.getElementById('note-tags') as HTMLInputElement;
    
    if (titleEl) {
      titleEl.value = note.title;
      titleEl.classList.remove('error');
    }
    if (contentEl) {
      contentEl.value = note.content;
      contentEl.classList.remove('error');
    }
    if (moodEl) moodEl.value = note.mood || 'neutral';
    if (tagsEl) tagsEl.value = note.tags?.join(', ') || '';
  }

  private clearErrorOnInput = (e: Event): void => {
    const target = e.target as HTMLElement;
    target.classList.remove('error');
  };

  render(): void {
    const moods: Array<{ value: Note['mood'], label: string }> = [
      { value: 'happy', label: '😊 Счастливый' },
      { value: 'sad', label: '😢 Грустный' },
      { value: 'neutral', label: '😐 Нейтральный (по умолчанию)' },
      { value: 'excited', label: '🤩 Взволнованный' },
      { value: 'tired', label: '😴 Усталый' }
    ];
    
    const allTags = this.noteService.getAllTags();
    
    this.container.innerHTML = `
      <div class="form-container">
        <h2>${this.currentNoteId ? '✏️ Редактировать запись' : '📝 Новая запись'}</h2>
        <form id="note-form">
          <div class="form-group">
            <label for="note-title">
              Заголовок <span class="required">*</span>
            </label>
            <input 
              type="text" 
              id="note-title" 
              placeholder="Введите заголовок..." 
              value="${this.currentNoteId ? (document.getElementById('note-title') as HTMLInputElement)?.value || '' : ''}"
              required 
            />
            <small class="hint">Обязательное поле</small>
          </div>
          
          <div class="form-group">
            <label for="note-content">
              Содержание <span class="required">*</span>
            </label>
            <textarea 
              id="note-content" 
              rows="10" 
              placeholder="Что у вас нового?..."
              required
            >${this.currentNoteId ? (document.getElementById('note-content') as HTMLTextAreaElement)?.value || '' : ''}</textarea>
            <small class="hint">Обязательное поле</small>
          </div>
          
          <div class="form-group">
            <label for="note-mood">Настроение</label>
            <select id="note-mood">
              <option value="">Выберите настроение (по умолчанию нейтральное)</option>
              ${moods.map(m => `<option value="${m.value}">${m.label}</option>`).join('')}
            </select>
            <small class="hint">Если не выбрано, будет установлено "нейтральное"</small>
          </div>
          
          <div class="form-group">
            <label for="note-tags">Теги (через запятую)</label>
            <input 
              type="text" 
              id="note-tags" 
              placeholder="например: работа, личное, идеи" 
              value="${this.currentNoteId ? (document.getElementById('note-tags') as HTMLInputElement)?.value || '' : ''}"
            />
            <small class="hint">Необязательное поле</small>
          </div>
          
          ${allTags.length > 0 ? `
            <div class="popular-tags">
              <span>Популярные теги:</span>
              <div class="tags-container">
                ${allTags.map(tag => `<span class="tag-selectable" data-tag="${tag}">#${tag}</span>`).join('')}
              </div>
            </div>
          ` : ''}
          
          <div class="form-actions">
            <button type="submit" class="btn-save">💾 Сохранить</button>
            ${this.currentNoteId ? `
              <button type="button" class="btn-cancel" id="cancel-edit">↩️ Отмена</button>
              <button type="button" class="btn-delete" id="delete-note">🗑️ Удалить</button>
            ` : ''}
          </div>
        </form>
      </div>
    `;

    this.attachEventListeners();
  }

  private attachEventListeners(): void {
    const form = document.getElementById('note-form');
    form?.addEventListener('submit', this.handleSubmit);

    // Очищаем ошибки при вводе
    const titleInput = document.getElementById('note-title');
    const contentInput = document.getElementById('note-content');
    
    titleInput?.addEventListener('input', this.clearErrorOnInput);
    contentInput?.addEventListener('input', this.clearErrorOnInput);

    const cancelBtn = document.getElementById('cancel-edit');
    cancelBtn?.addEventListener('click', () => {
      this.resetForm();
      this.render();
    });

    const deleteBtn = document.getElementById('delete-note');
    deleteBtn?.addEventListener('click', () => {
      if (this.currentNoteId && confirm('Вы уверены, что хотите удалить эту запись?')) {
        this.noteService.deleteNote(this.currentNoteId);
        this.showNotification('Запись удалена', 'info');
        this.resetForm();
        this.render();
        this.onNoteSaved();
      }
    });

    const tagSelectables = this.container.querySelectorAll('.tag-selectable');
    tagSelectables.forEach(el => {
      el.addEventListener('click', (e) => {
        const tag = (e.target as HTMLElement).getAttribute('data-tag');
        const tagsInput = document.getElementById('note-tags') as HTMLInputElement;
        if (tag && tagsInput) {
          const currentTags = tagsInput.value.split(',').map(t => t.trim()).filter(t => t);
          if (!currentTags.includes(tag)) {
            currentTags.push(tag);
            tagsInput.value = currentTags.join(', ');
          }
        }
      });
    });
  }
}