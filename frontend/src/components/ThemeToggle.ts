export class ThemeToggle {
  private container: HTMLElement;
  private isDarkMode: boolean = false;

  constructor(containerId: string) {
    this.container = document.getElementById(containerId)!;
    this.loadTheme();
    this.render();
  }

  private loadTheme(): void {
    // Проверяем сохраненную тему в localStorage
    const savedTheme = localStorage.getItem('theme');
    this.isDarkMode = savedTheme === 'dark';
    
    // Применяем тему
    if (this.isDarkMode) {
      document.body.classList.add('dark-theme');
    } else {
      document.body.classList.remove('dark-theme');
    }
  }

  private toggleTheme(): void {
    this.isDarkMode = !this.isDarkMode;
    
    // Сохраняем в localStorage
    localStorage.setItem('theme', this.isDarkMode ? 'dark' : 'light');
    
    // Применяем тему
    if (this.isDarkMode) {
      document.body.classList.add('dark-theme');
    } else {
      document.body.classList.remove('dark-theme');
    }
    
    this.render();
  }

  render(): void {
    this.container.innerHTML = `
      <button class="theme-toggle ${this.isDarkMode ? 'dark' : 'light'}" title="${this.isDarkMode ? 'Включить светлую тему' : 'Включить ночную тему'}">
        <span class="theme-toggle-icon">
          ${this.isDarkMode ? '🌙' : '☀️'}
        </span>
        <span class="theme-toggle-text">
          ${this.isDarkMode ? 'Ночной режим' : 'Дневной режим'}
        </span>
      </button>
    `;

    const toggleBtn = this.container.querySelector('.theme-toggle');
    toggleBtn?.addEventListener('click', () => this.toggleTheme());
  }
}