import pool from './config/database';
import bcrypt from 'bcrypt';

async function seedDatabase() {
  const client = await pool.connect();
  
  try {
    console.log('🌱 Seeding database...');
    await client.query('BEGIN');

    // Создаем тестового пользователя если его нет
    const passwordHash = await bcrypt.hash('password123', 10);
    const userResult = await client.query(`
      INSERT INTO users (id, email, password_hash, name)
      VALUES ('11111111-1111-1111-1111-111111111111', 'test@example.com', $1, 'Тестовый Пользователь')
      ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
      RETURNING id
    `, [passwordHash]);

    const userId = userResult.rows[0].id;
    console.log('✅ Test user created/updated');

    // Создаем тестовые заметки
    const notes = [
      {
        title: 'Моя первая запись',
        content: 'Сегодня я начал вести дневник. Это очень интересно! Планирую записывать сюда свои мысли и идеи каждый день.',
        mood: 'happy',
        tags: ['личное', 'начало'],
        isFavorite: true
      },
      {
        title: 'Рабочие планы',
        content: 'Нужно закончить проект до конца недели. Основные задачи:\n1. Завершить бэкенд\n2. Написать тесты\n3. Подготовить документацию',
        mood: 'neutral',
        tags: ['работа', 'планы'],
        isFavorite: false
      },
      {
        title: 'Отличная идея!',
        content: 'Придумал как улучшить приложение - добавить статистику настроения и графики. Это будет отличная фича!',
        mood: 'excited',
        tags: ['идеи', 'развитие'],
        isFavorite: true
      },
      {
        title: 'Вечерние размышления',
        content: 'Сегодня был продуктивный день. Успел многое сделать, но чувствую усталость. Завтра нужно выспаться.',
        mood: 'tired',
        tags: ['личное', 'мысли'],
        isFavorite: false
      }
    ];

    for (const note of notes) {
      await client.query(`
        INSERT INTO notes (user_id, title, content, mood, tags, is_favorite)
        VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT DO NOTHING
      `, [userId, note.title, note.content, note.mood, note.tags, note.isFavorite]);
    }
    console.log(`✅ ${notes.length} test notes created`);

    await client.query('COMMIT');
    console.log('✨ Database seeded successfully!');

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Seeding failed:', error);
  } finally {
    client.release();
    await pool.end();
  }
}

seedDatabase();