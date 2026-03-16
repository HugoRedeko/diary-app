import { NoteService } from './services/NoteService';
import { NoteList } from './components/NoteList';
import { NoteForm } from './components/NoteForm';
import { Calendar } from './components/Calendar';
import { NoteModal } from './components/NoteModal';
import { ThemeToggle } from './components/ThemeToggle';
import { Auth } from './components/Auth';
import { api } from './services/ApiService';
import { Note } from './models/Note'; // Импортируем класс Note из models, а не из types
import { User } from './types'; // Импортируем только User из types

class DiaryApp {
  private noteService: NoteService | null = null;
  private noteList: NoteList | null = null;
  private noteForm: NoteForm | null = null;
  private calendar: Calendar | null = null;
  private noteModal: NoteModal | null = null;
  private themeToggle: ThemeToggle | null = null;
  private auth: Auth | null = null;
  private isAuthenticated: boolean = false;

  constructor() {
    // Проверяем, есть ли уже структура приложения
    const existingApp = document.querySelector('.app');
    if (!existingApp) {
      this.createAppStructure();
    }
    this.checkAuth();
  }

  private async checkAuth(): Promise<void> {
    const token = localStorage.getItem('auth_token');
    
    if (token) {
      try {
        api.setToken(token);
        const user = await api.getCurrentUser();
        this.isAuthenticated = true;
        await this.initApp(user);
      } catch (error) {
        console.error('Auth check failed:', error);
        this.showAuth();
      }
    } else {
      this.showAuth();
    }
  }

  private showAuth(): void {
    // Скрываем основное приложение если оно было показано
    const appElement = document.querySelector('.app') as HTMLElement;
    if (appElement) {
      appElement.style.display = 'none';
    }

    // Создаем или показываем контейнер для авторизации
    let authContainer = document.getElementById('auth-container');
    if (!authContainer) {
      authContainer = document.createElement('div');
      authContainer.id = 'auth-container';
      document.body.appendChild(authContainer);
    } else {
      authContainer.style.display = 'block';
      authContainer.innerHTML = ''; // Очищаем
    }

    this.auth = new Auth('auth-container', async (user: User) => {
      this.isAuthenticated = true;
      await this.initApp(user);
    });
  }

  private createAppStructure(): void {
    const appDiv = document.createElement('div');
    appDiv.className = 'app';
    appDiv.style.display = 'none'; // Скрыто по умолчанию
    appDiv.innerHTML = `
      <header>
        <div class="header-content">
          <h1>📔 Мой дневник</h1>
          <div class="header-right">
            <div id="theme-toggle-container"></div>
            <div class="header-stats" id="total-notes">0 записей</div>
          </div>
        </div>
      </header>
      
      <main>
        <div class="sidebar">
          <div id="calendar-container"></div>
          <div id="notes-list"></div>
        </div>
        
        <div class="content">
          <div id="note-form-container"></div>
        </div>
      </main>
    `;
    
    document.body.appendChild(appDiv);
  }

  private async initApp(user: User): Promise<void> {
    // Скрываем форму авторизации
    const authContainer = document.getElementById('auth-container');
    if (authContainer) {
      authContainer.style.display = 'none';
    }

    // Показываем приложение
    const appElement = document.querySelector('.app') as HTMLElement;
    if (appElement) {
      appElement.style.display = 'flex';
    }

    // Обновляем информацию о пользователе в хедере
    this.updateUserInfo(user);

    // Инициализируем сервисы и компоненты
    this.noteService = new NoteService();
    
    // Ждем загрузки заметок
    await this.noteService.refreshNotes();
    
    this.noteModal = new NoteModal(
      this.noteService,
      this.handleNoteUpdated.bind(this)
    );
    
    this.noteList = new NoteList(
      'notes-list',
      this.noteService,
      this.handleNoteSelect.bind(this)
    );
    
    this.noteForm = new NoteForm(
      'note-form-container',
      this.noteService,
      this.handleNoteSaved.bind(this)
    );

    this.calendar = new Calendar(
      'calendar-container',
      this.noteService,
      this.handleDateSelect.bind(this)
    );

    this.themeToggle = new ThemeToggle('theme-toggle-container');

    this.updateTotalNotes();
  }

  private updateUserInfo(user: User): void {
    const statsElement = document.getElementById('total-notes');
    if (statsElement) {
      statsElement.innerHTML = `
        👤 ${user.name || user.email} | 
        <span id="notes-count">0 записей</span>
        <button class="logout-btn" id="logout-btn">🚪 Выйти</button>
      `;

      const logoutBtn = document.getElementById('logout-btn');
      logoutBtn?.addEventListener('click', () => this.logout());
    }
  }

  private logout(): void {
    api.clearToken();
    this.isAuthenticated = false;
    
    // Очищаем компоненты
    this.noteList = null;
    this.noteForm = null;
    this.calendar = null;
    this.noteModal = null;
    this.themeToggle = null;
    this.noteService = null;
    
    // Скрываем приложение
    const appElement = document.querySelector('.app') as HTMLElement;
    if (appElement) {
      appElement.style.display = 'none';
    }
    
    // Показываем форму авторизации
    this.showAuth();
  }

  private handleNoteSelect(note: Note): void {
    this.noteModal?.open(note);
  }

  private handleNoteSaved(): void {
    this.updateTotalNotes();
  }

  private handleNoteUpdated(): void {
    this.updateTotalNotes();
  }

  private handleDateSelect(date: Date | null): void {
    if (date && this.noteList) {
      this.noteList.filterByDate(date);
    } else if (this.noteList) {
      this.noteList.clearDateFilter();
    }
  }

  private updateTotalNotes(): void {
    if (!this.noteService) return;
    
    const total = this.noteService.getAllNotes().length;
    const notesCountEl = document.getElementById('notes-count');
    if (notesCountEl) {
      const word = this.getNotesWord(total);
      notesCountEl.textContent = `${total} ${word}`;
    }
  }

  private getNotesWord(count: number): string {
    if (count === 0) return 'записей';
    if (count === 1) return 'запись';
    if (count >= 2 && count <= 4) return 'записи';
    return 'записей';
  }
}

// Запускаем приложение после загрузки DOM
document.addEventListener('DOMContentLoaded', () => {
  new DiaryApp();
});