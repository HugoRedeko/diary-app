# 📔 Дневник

Приложение для ведения личного дневника с календарем, авторизацией и темной темой.

## 🚀 Возможности

- ✍️ Создание, редактирование и удаление записей
- 📅 Календарь с отметками дней с записями
- 🏷️ Теги для организации записей
- 😊 Отслеживание настроения
- 🔍 Поиск по записям
- 🌙 Темная тема
- 🔐 Авторизация и регистрация
- 💾 Сохранение данных в PostgreSQL

## 🛠️ Технологии

### Backend
- Node.js
- Express
- TypeScript
- PostgreSQL
- JWT авторизация
- Bcrypt для хеширования паролей

### Frontend
- TypeScript
- Webpack
- LocalStorage для темы

### DevOps
- Docker
- Docker Compose
- pgAdmin

## 📦 Установка и запуск

### Предварительные требования
- Node.js (v18+)
- Docker и Docker Compose
- npm или yarn

### 1. Клонирование репозитория
```bash
git clone https://github.com/HugoRedeko/diary-app.git
cd diary-app

2. Настройка бэкенда
bash

cd backend
npm install
cp .env.example .env
# Отредактируйте .env при необходимости

3. Запуск базы данных через Docker
bash

cd ..
docker-compose up -d

4. Миграция базы данных
bash

cd backend
npm run db:migrate

5. Запуск проекта
bash

# Из корневой папки
npm run dev

Приложение будет доступно по адресу:

    Frontend: http://localhost:9000

    Backend API: http://localhost:3001

    pgAdmin: http://localhost:5050 (admin@diary.com / admin)

🔑 Тестовый аккаунт

    Email: test@example.com

    Пароль: password123

📁 Структура проекта
text

diary-app/
├── backend/               # Бэкенд часть
│   ├── src/
│   │   ├── controllers/  # Контроллеры
│   │   ├── models/       # Модели данных
│   │   ├── routes/       # Маршруты API
│   │   ├── middleware/   # Промежуточное ПО
│   │   ├── config/       # Конфигурация
│   │   └── server.ts     # Точка входа
│   └── package.json
├── frontend/              # Фронтенд часть
│   ├── src/
│   │   ├── components/   # Компоненты
│   │   ├── services/     # Сервисы
│   │   ├── models/       # Модели
│   │   └── main.ts       # Точка входа
│   ├── public/
│   │   └── css/          # Стили
│   └── package.json
├── docker-compose.yml     # Docker композиция
└── README.md

    📄 Лицензия

MIT
text


## 5. Создай файл `.env.example`

**D:\My\TS\diary-app\backend\.env.example**:
```env
# Server
PORT=3001
NODE_ENV=development

# Database
DB_HOST=localhost
DB_PORT=5433
DB_NAME=diary_db
DB_USER=postgres
DB_PASSWORD=postgres

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d

# CORS
CLIENT_URL=http://localhost:9000