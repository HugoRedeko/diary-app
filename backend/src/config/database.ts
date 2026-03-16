import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5433'),
  database: process.env.DB_NAME || 'diary_db',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

// Тестируем подключение при старте
pool.connect((err, client, release) => {
  if (err) {
    console.error('❌ Ошибка подключения к PostgreSQL:', err.message);
    console.log('\n🔧 Проверьте настройки в .env файле:');
    console.log('   DB_HOST=localhost');
    console.log('   DB_PORT=5433');
    console.log('   DB_NAME=diary_db');
    console.log('   DB_USER=postgres');
    console.log('   DB_PASSWORD=postgres');
    console.log('\n💡 Убедитесь, что PostgreSQL запущен:');
    console.log('   docker ps | findstr diary-postgres');
  } else {
    console.log('✅ Connected to PostgreSQL database');
    release();
  }
});

pool.on('error', (err) => {
  console.error('❌ Unexpected error on idle client', err);
});

export default pool;