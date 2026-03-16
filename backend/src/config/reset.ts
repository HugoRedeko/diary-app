import { Pool } from 'pg';
import dotenv from 'dotenv';
import { exec } from 'child_process';
import { promisify } from 'util';
import readline from 'readline';

const execAsync = promisify(exec);
dotenv.config();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

async function resetDatabase() {
  const dbName = process.env.DB_NAME || 'diary_db';
  
  console.log('\n⚠️  ВНИМАНИЕ! Это удалит ВСЕ данные в базе данных!');
  console.log(`База данных: ${dbName}\n`);
  
  rl.question('Вы уверены? Напишите "YES" для подтверждения: ', async (answer) => {
    if (answer !== 'YES') {
      console.log('❌ Операция отменена');
      rl.close();
      return;
    }

    try {
      console.log('🔄 Начинаем сброс базы данных...');

      // Подключаемся к postgres
      const adminPool = new Pool({
        host: process.env.DB_HOST,
        port: parseInt(process.env.DB_PORT || '5433'),
        database: 'postgres',
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
      });

      // Закрываем все соединения с целевой БД
      await adminPool.query(`
        SELECT pg_terminate_backend(pid)
        FROM pg_stat_activity
        WHERE datname = $1 AND pid <> pg_backend_pid()
      `, [dbName]);

      // Удаляем базу данных
      await adminPool.query(`DROP DATABASE IF EXISTS ${dbName}`);
      console.log(`✅ База данных ${dbName} удалена`);

      // Создаем заново
      await adminPool.query(`CREATE DATABASE ${dbName}`);
      console.log(`✅ База данных ${dbName} создана заново`);

      await adminPool.end();

      console.log('🎉 База данных успешно сброшена!');
      console.log('Запустите миграцию: npm run db:migrate\n');

    } catch (error) {
      console.error('❌ Ошибка при сбросе базы данных:', error);
    } finally {
      rl.close();
    }
  });
}

resetDatabase();