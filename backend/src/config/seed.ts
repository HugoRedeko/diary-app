import { Pool } from 'pg';
import dotenv from 'dotenv';
import bcrypt from 'bcrypt';

dotenv.config();

const pool = new Pool({
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '5433'),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

async function seedDatabase() {
  const client = await pool.connect();
  
  try {
    console.log('🌱 Начинаем заполнение тестовыми данными...');
    await client.query('BEGIN');

    // Создаем тестового пользователя
    const passwordHash = await bcrypt.hash('password123', 10);
    const userResult = await client.query(`
      INSERT INTO users (email, password_hash, name)
      VALUES ('test@example.com', $1, 'Тестовый Пользователь')
      ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
      RETURNING id
    `, [passwordHash]);

    const userId = userResult.rows[0].id;
    console.log('✅ Тестовый пользователь создан');

    // Создаем теги
    const tags = [
      { name: 'личное', color: '#3498db' },
      { name: 'работа', color: '#e74c3c' },
      { name: 'идеи', color: '#2ecc71' },
      { name: 'важное', color: '#f39c12' },
    ];

    const tagIds = [];
    for (const tag of tags) {
      const result = await client.query(`
        INSERT INTO tags (user_id, name, color)
        VALUES ($1, $2, $3)
        ON CONFLICT (user_id, name) DO NOTHING
        RETURNING id
      `, [userId, tag.name, tag.color]);
      
      if (result.rows[0]) {
        tagIds.push(result.rows[0]);
      }
    }
    console.log('✅ Теги созданы');

    // Создаем тестовые заметки
    const notes = [
      {
        title: 'Мой первый день в приложении',
        content: 'Сегодня я начал использовать это замечательное приложение для ведения дневника. Очень удобно записывать свои мысли и идеи!',
        mood: 'happy',
        tags: ['личное'],
        isFavorite: true,
      },
      {
        title: 'Рабочие планы на неделю',
        content: 'Нужно закончить проект до пятницы. Основные задачи:\n1. Завершить бэкенд\n2. Написать тесты\n3. Подготовить презентацию',
        mood: 'neutral',
        tags: ['работа', 'важное'],
        isFavorite: false,
      },
      {
        title: 'Идея для нового проекта',
        content: 'Придумал отличную идею для мобильного приложения! Нужно записать основные фичи:\n- Интеграция с календарем\n- Напоминания\n- Статистика настроения',
        mood: 'excited',
        tags: ['идеи'],
        isFavorite: true,
      },
      {
        title: 'Вечерние размышления',
        content: 'Сегодня был продуктивный день. Успел многое сделать, но чувствую усталость. Завтра нужно выспаться и продолжить работу.',
        mood: 'tired',
        tags: ['личное'],
        isFavorite: false,
      },
    ];

    for (const note of notes) {
      await client.query(`
        INSERT INTO notes (user_id, title, content, mood, tags, is_favorite)
        VALUES ($1, $2, $3, $4, $5, $6)
      `, [userId, note.title, note.content, note.mood, note.tags, note.isFavorite]);
    }
    console.log('✅ Тестовые заметки созданы');

    await client.query('COMMIT');
    
    console.log('\n📊 Итог:');
    console.log(`   Пользователь: test@example.com / password123`);
    console.log(`   Создано заметок: ${notes.length}`);
    console.log(`   Создано тегов: ${tags.length}`);
    console.log('\n✨ База данных успешно заполнена!');

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Ошибка при заполнении данными:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

seedDatabase().then(() => {
  console.log('🎉 Процесс завершен!');
  process.exit(0);
}).catch((error) => {
  console.error('💥 Ошибка:', error);
  process.exit(1);
});