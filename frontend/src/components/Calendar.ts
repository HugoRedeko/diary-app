import { NoteService } from '../services/NoteService';
import { DayWithNotes } from '../types';

export class Calendar {
  private container: HTMLElement;
  private noteService: NoteService;
  private currentDate: Date;
  private onDateSelect: (date: Date | null) => void;
  private selectedDate: Date | null = null;
  private isOpen: boolean = false; // Состояние для открытия/закрытия

  constructor(
    containerId: string, 
    noteService: NoteService, 
    onDateSelect: (date: Date | null) => void
  ) {
    const container = document.getElementById(containerId);
    if (!container) {
      throw new Error(`Container with id "${containerId}" not found`);
    }
    this.container = container;
    this.noteService = noteService;
    this.onDateSelect = onDateSelect;
    this.currentDate = new Date();
    
    // Закрывать календарь при клике вне его
    document.addEventListener('click', (e: MouseEvent) => {
      if (this.isOpen && !this.container.contains(e.target as Node)) {
        this.isOpen = false;
        this.render();
      }
    });

    this.noteService.subscribe(() => this.render());
    this.render();
  }

  private toggleCalendar(e?: MouseEvent): void {
    if (e) e.stopPropagation();
    this.isOpen = !this.isOpen;
    if (this.isOpen) {
      // При открытии показываем текущий месяц
      this.currentDate = new Date();
    }
    this.render();
  }

  private getDaysInMonth(date: Date): DayWithNotes[] {
    const year = date.getFullYear();
    const month = date.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    
    let daysFromPrevMonth = firstDay.getDay() - 1;
    if (daysFromPrevMonth < 0) daysFromPrevMonth = 6;
    
    const daysFromNextMonth = 6 - lastDay.getDay();
    
    const days: DayWithNotes[] = [];
    
    for (let i = daysFromPrevMonth; i > 0; i--) {
      const date = new Date(year, month, -i + 1);
      days.push({
        date,
        notes: [],
        hasNotes: false,
        isCurrentMonth: false
      });
    }
    
    for (let i = 1; i <= lastDay.getDate(); i++) {
      const date = new Date(year, month, i);
      const notes = this.noteService.getNotesByDate(date);
      days.push({
        date,
        notes,
        hasNotes: notes.length > 0,
        isCurrentMonth: true
      });
    }
    
    for (let i = 1; i <= daysFromNextMonth; i++) {
      const date = new Date(year, month + 1, i);
      days.push({
        date,
        notes: [],
        hasNotes: false,
        isCurrentMonth: false
      });
    }
    
    return days;
  }

  private isToday(date: Date): boolean {
    const today = new Date();
    return date.getDate() === today.getDate() &&
           date.getMonth() === today.getMonth() &&
           date.getFullYear() === today.getFullYear();
  }

  private isSelected(date: Date): boolean {
    if (!this.selectedDate) return false;
    return date.getDate() === this.selectedDate.getDate() &&
           date.getMonth() === this.selectedDate.getMonth() &&
           date.getFullYear() === this.selectedDate.getFullYear();
  }

  private changeMonth(delta: number, e?: MouseEvent): void {
    if (e) e.stopPropagation();
    this.currentDate = new Date(
      this.currentDate.getFullYear(),
      this.currentDate.getMonth() + delta,
      1
    );
    this.render();
  }

  private selectDate(date: Date, e: MouseEvent): void {
    e.stopPropagation();
    this.selectedDate = date;
    this.onDateSelect(this.selectedDate);
    this.isOpen = false; // Закрываем после выбора
    this.render();
  }

  private clearDate(e?: MouseEvent): void {
    if (e) e.stopPropagation();
    this.selectedDate = null;
    this.onDateSelect(null);
    this.isOpen = false;
    this.render();
  }

  private goToToday(e?: MouseEvent): void {
    if (e) e.stopPropagation();
    this.currentDate = new Date();
    this.selectedDate = new Date();
    this.onDateSelect(this.selectedDate);
    this.isOpen = false;
    this.render();
  }

  render(): void {
    const today = new Date();
    const days = this.getDaysInMonth(this.currentDate);
    const weekDays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
    const monthNames = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
                       'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
    
    // Форматирование сегодняшней даты
    const todayStr = today.toLocaleDateString('ru-RU', { 
      day: 'numeric', 
      month: 'long', 
      year: 'numeric' 
    });

    // Форматирование выбранной даты
    const selectedDateStr = this.selectedDate 
      ? this.selectedDate.toLocaleDateString('ru-RU', { 
          day: 'numeric', 
          month: 'long', 
          year: 'numeric' 
        })
      : null;

    this.container.innerHTML = `
      <div class="minimal-calendar">
        <!-- Верхняя панель с сегодняшней датой -->
        <div class="calendar-top-bar">
          <div class="today-info">
            <span class="today-label">Сегодня</span>
            <span class="today-date">${todayStr}</span>
          </div>
          <div class="calendar-actions">
            ${this.selectedDate ? `
              <div class="selected-date-badge">
                <span>📌 ${selectedDateStr}</span>
                <button class="clear-date-btn" title="Сбросить дату">✕</button>
              </div>
            ` : ''}
            <button class="calendar-toggle-btn ${this.isOpen ? 'active' : ''}" 
                    title="${this.isOpen ? 'Закрыть календарь' : 'Открыть календарь'}">
              📅
            </button>
          </div>
        </div>

        <!-- Выпадающий календарь -->
        ${this.isOpen ? `
          <div class="calendar-dropdown">
            <div class="calendar-header">
              <button class="nav-btn prev" title="Предыдущий месяц">←</button>
              <span class="current-month">${monthNames[this.currentDate.getMonth()]} ${this.currentDate.getFullYear()}</span>
              <button class="nav-btn next" title="Следующий месяц">→</button>
            </div>
            
            <div class="calendar-weekdays">
              ${weekDays.map(day => `<div class="weekday">${day}</div>`).join('')}
            </div>
            
            <div class="calendar-grid">
              ${Array.from({ length: Math.ceil(days.length / 7) }, (_, weekIndex) => `
                <div class="calendar-week">
                  ${days.slice(weekIndex * 7, (weekIndex + 1) * 7).map(day => `
                    <div 
                      class="calendar-day 
                        ${!day.isCurrentMonth ? 'other-month' : ''} 
                        ${day.hasNotes ? 'has-notes' : ''}
                        ${this.isToday(day.date) ? 'today' : ''}
                        ${this.isSelected(day.date) ? 'selected' : ''}
                      "
                      data-date="${day.date.toISOString()}"
                    >
                      <span class="day-number">${day.date.getDate()}</span>
                      ${day.hasNotes ? '<span class="dot"></span>' : ''}
                    </div>
                  `).join('')}
                </div>
              `).join('')}
            </div>
            
            <div class="calendar-footer">
              <button class="today-btn">Сегодня</button>
            </div>
          </div>
        ` : ''}
      </div>
    `;

    this.attachEventListeners();
  }

  private attachEventListeners(): void {
    // Кнопка открытия/закрытия календаря
    const toggleBtn = this.container.querySelector('.calendar-toggle-btn');
    toggleBtn?.addEventListener('click', (e) => this.toggleCalendar(e as MouseEvent));

    // Кнопка очистки даты
    const clearBtn = this.container.querySelector('.clear-date-btn');
    clearBtn?.addEventListener('click', (e) => this.clearDate(e as MouseEvent));

    if (!this.isOpen) return;

    // Кнопки навигации
    const prevBtn = this.container.querySelector('.prev');
    const nextBtn = this.container.querySelector('.next');
    const todayBtn = this.container.querySelector('.today-btn');
    
    prevBtn?.addEventListener('click', (e) => this.changeMonth(-1, e as MouseEvent));
    nextBtn?.addEventListener('click', (e) => this.changeMonth(1, e as MouseEvent));
    todayBtn?.addEventListener('click', (e) => this.goToToday(e as MouseEvent));
    
    // Клик по дням
    const dayElements = this.container.querySelectorAll('.calendar-day');
    dayElements.forEach(day => {
      day.addEventListener('click', (e) => {
        const dateStr = day.getAttribute('data-date');
        if (dateStr) {
          this.selectDate(new Date(dateStr), e as MouseEvent);
        }
      });
    });
  }
}