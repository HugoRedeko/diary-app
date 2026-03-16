import { Pool } from 'pg';
import dotenv from 'dotenv';
import bcrypt from 'bcrypt';

dotenv.config();

let pool: Pool | null = null;

async function getPool() {
  if (!pool) {
    pool = new Pool({
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT || '5433'),
      database: process.env.DB_NAME,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      max: 1, // Ограничиваем для миграции
      connectionTimeoutMillis: 5000,
    });
  }
  return pool;
}

async function closePool() {
  if (pool) {
    await pool.end();
    pool = null;
  }
}

const createTables = async () => {
  const client = await (await getPool()).connect();
  
  try {
    console.log('🔄 Начинаем создание таблиц...');
    await client.query('BEGIN');

    // Включаем расширение для генерации UUID
    await client.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp";');
    console.log('✅ Расширение uuid-ossp включено');

    // Создаем таблицу пользователей
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        name VARCHAR(100),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Таблица users создана');

    // Создаем таблицу заметок
    await client.query(`
      CREATE TABLE IF NOT EXISTS notes (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        title VARCHAR(255) NOT NULL,
        content TEXT,
        mood VARCHAR(50),
        tags TEXT[] DEFAULT '{}',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        is_archived BOOLEAN DEFAULT FALSE,
        is_favorite BOOLEAN DEFAULT FALSE
      )
    `);
    console.log('✅ Таблица notes создана');

    // Создаем индексы
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_notes_user_id ON notes(user_id);
      CREATE INDEX IF NOT EXISTS idx_notes_created_at ON notes(created_at);
      CREATE INDEX IF NOT EXISTS idx_notes_updated_at ON notes(updated_at);
    `);
    
    // Индекс для GIN массива тегов
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_notes_tags ON notes USING GIN(tags);
    `);
    
    console.log('✅ Индексы созданы');

    // Создаем таблицу тегов
    await client.query(`
      CREATE TABLE IF NOT EXISTS tags (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        name VARCHAR(50) NOT NULL,
        color VARCHAR(7) DEFAULT '#3498db',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, name)
      )
    `);
    console.log('✅ Таблица tags создана');

    // Создаем таблицу для связи заметок и тегов
    await client.query(`
      CREATE TABLE IF NOT EXISTS note_tags (
        note_id UUID REFERENCES notes(id) ON DELETE CASCADE,
        tag_id UUID REFERENCES tags(id) ON DELETE CASCADE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (note_id, tag_id)
      )
    `);
    console.log('✅ Таблица note_tags создана');

    // Функция для автоматического обновления updated_at
    await client.query(`
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updated_at = CURRENT_TIMESTAMP;
        RETURN NEW;
      END;
      $$ language 'plpgsql';
    `);

    // Триггер для notes
    await client.query(`
      DROP TRIGGER IF EXISTS update_notes_updated_at ON notes;
      CREATE TRIGGER update_notes_updated_at
        BEFORE UPDATE ON notes
        FOR EACH ROW
        EXECUTE FUNCTION update_updated_at_column();
    `);

    // Триггер для users
    await client.query(`
      DROP TRIGGER IF EXISTS update_users_updated_at ON users;
      CREATE TRIGGER update_users_updated_at
        BEFORE UPDATE ON users
        FOR EACH ROW
        EXECUTE FUNCTION update_updated_at_column();
    `);
    console.log('✅ Триггеры созданы');

    // Создаем тестового пользователя (только для разработки)
    if (process.env.NODE_ENV === 'development') {
      const passwordHash = await bcrypt.hash('password123', 10);
      const testUser = await client.query(`
        INSERT INTO users (email, password_hash, name)
        VALUES ('test@example.com', $1, 'Тестовый Пользователь')
        ON CONFLICT (email) DO NOTHING
        RETURNING id
      `, [passwordHash]);

      if (testUser.rows.length > 0) {
        console.log('✅ Тестовый пользователь создан (test@example.com / password123)');
      } else {
        console.log('ℹ️ Тестовый пользователь уже существует');
      }
    }

    await client.query('COMMIT');
    console.log('🎉 Все таблицы успешно созданы!');

    // Показываем статистику
    const stats = await client.query(`
      SELECT 
        (SELECT COUNT(*) FROM users) as users_count,
        (SELECT COUNT(*) FROM notes) as notes_count,
        (SELECT COUNT(*) FROM tags) as tags_count
    `);
    
    console.log('\n📊 Статистика базы данных:');
    console.log(`   Пользователей: ${stats.rows[0].users_count}`);
    console.log(`   Заметок: ${stats.rows[0].notes_count}`);
    console.log(`   Тегов: ${stats.rows[0].tags_count}`);

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Ошибка при создании таблиц:', error);
    throw error;
  } finally {
    client.release();
  }
};

// Запускаем миграцию
(async () => {
  try {
    await createTables();
    console.log('✨ Миграция успешно завершена!');
  } catch (error) {
    console.error('💥 Миграция не удалась:', error);
    process.exit(1);
  } finally {
    await closePool();
  }
})();