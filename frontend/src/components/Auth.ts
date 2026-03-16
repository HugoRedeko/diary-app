import { api } from '../services/ApiService';
import { User } from '../types';

export class Auth {
  private container: HTMLElement;
  private onAuthSuccess: (user: User) => void;
  private isLoginMode: boolean = true;

  constructor(containerId: string, onAuthSuccess: (user: User) => void) {
    const container = document.getElementById(containerId);
    if (!container) {
      throw new Error(`Container with id "${containerId}" not found`);
    }
    this.container = container;
    this.onAuthSuccess = onAuthSuccess;
    this.render();
  }

  private toggleMode(): void {
    this.isLoginMode = !this.isLoginMode;
    this.render();
  }

  private showError(message: string): void {
    const errorEl = document.getElementById('auth-error');
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.style.display = 'block';
      setTimeout(() => {
        errorEl.style.display = 'none';
      }, 3000);
    }
  }

  private async handleSubmit(e: Event): Promise<void> {
    e.preventDefault();
    
    const email = (document.getElementById('auth-email') as HTMLInputElement).value;
    const password = (document.getElementById('auth-password') as HTMLInputElement).value;
    const name = (document.getElementById('auth-name') as HTMLInputElement)?.value;

    // Валидация
    if (!email || !password) {
      this.showError('Заполните все обязательные поля');
      return;
    }

    if (!this.isLoginMode && !name) {
      this.showError('Введите имя');
      return;
    }

    if (password.length < 6) {
      this.showError('Пароль должен быть не менее 6 символов');
      return;
    }

    // Валидация email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      this.showError('Введите корректный email');
      return;
    }

    try {
      let result;
      if (this.isLoginMode) {
        result = await api.login(email, password);
      } else {
        result = await api.register(email, password, name);
      }

      // Успешная авторизация
      this.onAuthSuccess(result.user);
      
    } catch (error: any) {
      this.showError(error.message || 'Ошибка авторизации');
    }
  }

  render(): void {
    this.container.innerHTML = `
      <div class="auth-container">
        <div class="auth-box">
          <h2>📔 Дневник</h2>
          <p class="auth-subtitle">${this.isLoginMode ? 'Вход в дневник' : 'Регистрация'}</p>
          
          <div class="auth-error" id="auth-error"></div>
          
          <form class="auth-form" id="auth-form">
            ${!this.isLoginMode ? `
              <div class="form-group">
                <label for="auth-name">Имя</label>
                <input 
                  type="text" 
                  id="auth-name" 
                  placeholder="Введите ваше имя"
                  autocomplete="name"
                />
              </div>
            ` : ''}
            
            <div class="form-group">
              <label for="auth-email">Email</label>
              <input 
                type="email" 
                id="auth-email" 
                placeholder="example@mail.com"
                required
                autocomplete="username"
              />
            </div>
            
            <div class="form-group">
              <label for="auth-password">Пароль</label>
              <input 
                type="password" 
                id="auth-password" 
                placeholder="••••••••"
                required
                autocomplete="current-password"
              />
              <small class="hint">Минимум 6 символов</small>
            </div>
            
            <button type="submit" class="auth-submit-btn">
              ${this.isLoginMode ? '🔑 Войти' : '📝 Зарегистрироваться'}
            </button>
          </form>
          
          <div class="auth-switch">
            ${this.isLoginMode ? 'Нет аккаунта?' : 'Уже есть аккаунт?'}
            <button class="link-btn" id="auth-toggle">
              ${this.isLoginMode ? 'Зарегистрироваться' : 'Войти'}
            </button>
          </div>

          ${!this.isLoginMode ? `
            <div class="auth-info">
              <p>✨ Уже есть тестовый аккаунт?</p>
              <p>Email: <strong>test@example.com</strong></p>
              <p>Пароль: <strong>password123</strong></p>
            </div>
          ` : ''}
        </div>
      </div>
    `;

    const form = document.getElementById('auth-form');
    form?.addEventListener('submit', (e) => this.handleSubmit(e));

    const toggleBtn = document.getElementById('auth-toggle');
    toggleBtn?.addEventListener('click', () => this.toggleMode());
  }
}