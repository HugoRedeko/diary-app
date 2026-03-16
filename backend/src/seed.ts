import pool from './config/database';
import bcrypt from 'bcrypt';

async function seedDatabase() {
  const client = await pool.connect();
  
  try {
    console.log('🌱 Начинаем заполнение тестовыми данными...');
    await client.query('BEGIN');

    // Получаем тестового пользователя
    const userResult = await client.query(`
      SELECT id FROM users WHERE email = 'test@example.com'
    `);

    if (userResult.rows.length === 0) {
      console.log('❌ Тестовый пользователь не найден!');
      return;
    }

    const userId = userResult.rows[0].id;
    console.log(`✅ Найден пользователь с ID: ${userId}`);

    // Создаем теги
    const tags = [
      { name: 'личное', color: '#3498db' },
      { name: 'работа', color: '#e74c3c' },
      { name: 'идеи', color: '#2ecc71' },
      { name: 'путешествия', color: '#f39c12' },
      { name: 'здоровье', color: '#9b59b6' },
    ];

    for (const tag of tags) {
      await client.query(`
        INSERT INTO tags (user_id, name, color)
        VALUES ($1, $2, $3)
        ON CONFLICT (user_id, name) DO NOTHING
      `, [userId, tag.name, tag.color]);
    }
    console.log('✅ Теги созданы');

    // Создаем заметки
    const notes = [
      {
        title: 'Мой первый день в приложении',
        content: `Сегодня я начал использовать это замечательное приложение для ведения дневника. 

Очень удобно записывать свои мысли и идеи! Интерфейс простой и понятный, а календарь помогает ориентироваться по датам.

Плюсы приложения:
✓ Красивый дизайн
✓ Удобный поиск
✓ Поддержка тегов
✓ Календарь

Буду пользоваться!`,
        mood: 'happy',
        tags: ['личное'],
        isFavorite: true,
      },
      {
        title: 'Планы на неделю',
        content: `📋 **Рабочие задачи:**
1. Закончить бэкенд для дневника
2. Написать тесты
3. Подготовить документацию
4. Деплой на сервер

🏠 **Домашние дела:**
- Сходить в магазин
- Убраться в квартире
- Позвонить родителям

🎯 **Цели:**
* Прочитать книгу
* Сходить в спортзал 3 раза`,
        mood: 'neutral',
        tags: ['работа', 'личное'],
        isFavorite: false,
      },
      {
        title: 'Гениальная идея!',
        content: `💡 Придумал отличную идею для нового мобильного приложения!

**Название:** MoodTracker
**Суть:** Приложение для отслеживания настроения с интеграцией в дневник

**Основные фичи:**
• Графики настроения по дням/неделям/месяцам
• Связь настроения с записями в дневнике
• Статистика и аналитика
• Напоминания

**Технологии:**
- React Native
- Node.js
- PostgreSQL
- D3.js для графиков

Надо обсудить с командой!`,
        mood: 'excited',
        tags: ['идеи', 'работа'],
        isFavorite: true,
      },
      {
        title: 'Выходные на море',
        content: `🌊 Отлично провели выходные на море!

Погода была прекрасная, вода теплая. Накупались от души!

**Фотоотчет:**
- Закат в пятницу - невероятный
- Прогулка по набережной
- Вкусный ужин в ресторане
- Встреча рассвета

Обязательно нужно повторить в следующем месяце! 🏖️`,
        mood: 'happy',
        tags: ['путешествия', 'личное'],
        isFavorite: true,
      },
      {
        title: 'Вечерние размышления',
        content: `Сегодня был очень продуктивный день, но к вечеру сильно устал.

**Что сделано:**
✓ Закончил миграции для БД
✓ Написал документацию
✓ Провел код-ревью
✓ Встретился с друзьями

**Мысли:**
Важно находить баланс между работой и отдыхом. Нужно больше времени уделять сну и здоровью.

Завтра планирую:
1. Выспаться
2. Сходить в спортзал
3. Поработать над новым проектом
4. Почитать книгу`,
        mood: 'tired',
        tags: ['личное', 'здоровье'],
        isFavorite: false,
      }
    ];

    for (const note of notes) {
      await client.query(`
        INSERT INTO notes (user_id, title, content, mood, tags, is_favorite)
        VALUES ($1, $2, $3, $4, $5, $6)
      `, [userId, note.title, note.content, note.mood, note.tags, note.isFavorite]);
    }
    console.log(`✅ Создано ${notes.length} тестовых заметок`);

    await client.query('COMMIT');
    
    console.log('\n📊 Итог:');
    console.log(`   👤 Пользователь: test@example.com`);
    console.log(`   🏷️  Тегов: ${tags.length}`);
    console.log(`   📝 Заметок: ${notes.length}`);
    console.log('\n✨ База данных успешно заполнена!');

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Ошибка при заполнении данными:', error);
  } finally {
    client.release();
    await pool.end();
  }
}

seedDatabase();