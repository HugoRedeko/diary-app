import { api } from '../services/ApiService';

export class LoginForm {
  private container: HTMLElement;
  private onLoginSuccess: () => void;

  constructor(containerId: string, onLoginSuccess: () => void) {
    const container = document.getElementById(containerId);
    if (!container) {
      throw new Error(`Container with id "${containerId}" not found`);
    }
    this.container = container;
    this.onLoginSuccess = onLoginSuccess;
    this.render();
  }

  private handleLogin = async (e: Event) => {
    e.preventDefault();
    
    const email = (document.getElementById('login-email') as HTMLInputElement).value;
    const password = (document.getElementById('login-password') as HTMLInputElement).value;
    const errorDiv = document.getElementById('login-error');
    const submitBtn = document.querySelector('#login button[type="submit"]') as HTMLButtonElement;

    try {
      // Дизейблим кнопку во время запроса
      submitBtn.disabled = true;
      submitBtn.textContent = 'Вход...';
      
      await api.login(email, password);
      
      // Если успешно, вызываем колбек
      this.onLoginSuccess();
    } catch (error: any) {
      console.error('Login failed:', error);
      if (errorDiv) {
        errorDiv.textContent = 'Ошибка входа. Проверьте email и пароль.';
        errorDiv.style.display = 'block';
      }
      // Возвращаем кнопку в исходное состояние
      submitBtn.disabled = false;
      submitBtn.textContent = 'Войти';
    }
  };

  private handleRegister = async (e: Event) => {
    e.preventDefault();
    
    const email = (document.getElementById('reg-email') as HTMLInputElement).value;
    const password = (document.getElementById('reg-password') as HTMLInputElement).value;
    const name = (document.getElementById('reg-name') as HTMLInputElement).value;
    const errorDiv = document.getElementById('reg-error');
    const submitBtn = document.querySelector('#register button[type="submit"]') as HTMLButtonElement;

    try {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Регистрация...';
      
      await api.register(email, password, name);
      
      this.onLoginSuccess();
    } catch (error: any) {
      console.error('Registration failed:', error);
      if (errorDiv) {
        errorDiv.textContent = 'Ошибка регистрации. Возможно, email уже используется.';
        errorDiv.style.display = 'block';
      }
      submitBtn.disabled = false;
      submitBtn.textContent = 'Зарегистрироваться';
    }
  };

  private showLogin() {
    document.getElementById('login-form')!.style.display = 'block';
    document.getElementById('register-form')!.style.display = 'none';
    document.getElementById('show-register')!.style.display = 'inline-block';
    document.getElementById('show-login')!.style.display = 'none';
  }

  private showRegister() {
    document.getElementById('login-form')!.style.display = 'none';
    document.getElementById('register-form')!.style.display = 'block';
    document.getElementById('show-register')!.style.display = 'none';
    document.getElementById('show-login')!.style.display = 'inline-block';
  }

  render() {
    this.container.innerHTML = `
      <div class="auth-container">
        <div class="auth-box">
          <h2>📔 Дневник</h2>
          <p class="auth-subtitle">Войдите или зарегистрируйтесь</p>
          
          <div id="login-form" class="auth-form">
            <h3>Вход</h3>
            <form id="login">
              <div class="form-group">
                <label for="login-email">Email</label>
                <input type="email" id="login-email" placeholder="test@example.com" required />
              </div>
              <div class="form-group">
                <label for="login-password">Пароль</label>
                <input type="password" id="login-password" placeholder="••••••••" required />
              </div>
              <div id="login-error" class="auth-error"></div>
              <button type="submit">Войти</button>
            </form>
            <p class="auth-switch">
              Нет аккаунта? 
              <button id="show-register" class="link-btn">Зарегистрироваться</button>
            </p>
          </div>

          <div id="register-form" class="auth-form" style="display: none;">
            <h3>Регистрация</h3>
            <form id="register">
              <div class="form-group">
                <label for="reg-name">Имя</label>
                <input type="text" id="reg-name" placeholder="Ваше имя" />
              </div>
              <div class="form-group">
                <label for="reg-email">Email</label>
                <input type="email" id="reg-email" placeholder="test@example.com" required />
              </div>
              <div class="form-group">
                <label for="reg-password">Пароль</label>
                <input type="password" id="reg-password" placeholder="••••••••" required />
              </div>
              <div id="reg-error" class="auth-error"></div>
              <button type="submit">Зарегистрироваться</button>
            </form>
            <p class="auth-switch">
              Уже есть аккаунт? 
              <button id="show-login" class="link-btn">Войти</button>
            </p>
          </div>
          
          <div class="auth-info">
            <p>Тестовый пользователь:</p>
            <p><strong>test@example.com / password123</strong></p>
          </div>
        </div>
      </div>
    `;

    document.getElementById('login')?.addEventListener('submit', this.handleLogin);
    document.getElementById('register')?.addEventListener('submit', this.handleRegister);
    document.getElementById('show-register')?.addEventListener('click', () => this.showRegister());
    document.getElementById('show-login')?.addEventListener('click', () => this.showLogin());
  }
}