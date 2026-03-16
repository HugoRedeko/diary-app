-- Создаем базу данных если её нет
CREATE DATABASE diary_db;

-- Подключаемся к базе
\c diary_db;

-- Включаем расширение для UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Таблица пользователей
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Таблица заметок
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
);

-- Индексы
CREATE INDEX IF NOT EXISTS idx_notes_user_id ON notes(user_id);
CREATE INDEX IF NOT EXISTS idx_notes_created_at ON notes(created_at);
CREATE INDEX IF NOT EXISTS idx_notes_updated_at ON notes(updated_at);
CREATE INDEX IF NOT EXISTS idx_notes_mood ON notes(mood);
CREATE INDEX IF NOT EXISTS idx_notes_tags ON notes USING GIN(tags);

-- Функция для обновления updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Триггеры
DROP TRIGGER IF EXISTS update_notes_updated_at ON notes;
CREATE TRIGGER update_notes_updated_at
    BEFORE UPDATE ON notes
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Создаем тестового пользователя (пароль: password123)
INSERT INTO users (id, email, password_hash, name) 
VALUES (
    '11111111-1111-1111-1111-111111111111',
    'test@example.com', 
    '$2b$10$gWgokMWeM8ugq0plcXi2rOBi4jLb093VQBLR3u1Di1C/Q6iCC.t2a', -- Этот хеш нужно будет заменить на реальный
    'Тестовый Пользователь'
) ON CONFLICT (email) DO NOTHING;

-- Создаем тестовые заметки
INSERT INTO notes (id, user_id, title, content, mood, tags, is_favorite) VALUES
    ('22222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111', 
     'Моя первая запись', 'Сегодня я начал вести дневник. Это очень интересно!', 
     'happy', ARRAY['личное'], true),
    ('33333333-3333-3333-3333-333333333333', '11111111-1111-1111-1111-111111111111',
     'Рабочие планы', 'Нужно закончить проект до конца недели.',
     'neutral', ARRAY['работа', 'важное'], false),
    ('44444444-4444-4444-4444-444444444444', '11111111-1111-1111-1111-111111111111',
     'Отличная идея!', 'Придумал как улучшить приложение.',
     'excited', ARRAY['идеи'], true);

-- Показываем результат
SELECT 'Database initialized successfully!' as message;
SELECT COUNT(*) as users_count FROM users;
SELECT COUNT(*) as notes_count FROM notes;