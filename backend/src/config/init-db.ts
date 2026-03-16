import { Pool } from 'pg';
import dotenv from 'dotenv';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);
dotenv.config();

async function createDatabase() {
  const dbName = process.env.DB_NAME || 'diary_db';
  let adminPool: Pool | null = null;
  
  try {
    console.log(`🔍 Проверяем существование базы данных "${dbName}"...`);
    
    // Подключаемся к стандартной базе postgres для создания новой БД
    adminPool = new Pool({
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT || '5433'),
      database: 'postgres',
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
    });

    // Проверяем, существует ли база данных
    const checkResult = await adminPool.query(
      "SELECT datname FROM pg_database WHERE datname = $1",
      [dbName]
    );

    if (checkResult.rows.length === 0) {
      console.log(`📦 База данных "${dbName}" не найдена. Создаем...`);
      
      // Пробуем создать через SQL
      try {
        await adminPool.query(`CREATE DATABASE ${dbName}`);
        console.log(`✅ База данных "${dbName}" успешно создана через SQL!`);
      } catch (sqlError) {
        console.log('❌ Не удалось создать через SQL, пробуем через командную строку...');
        
        // Если не получилось через SQL, пробуем через командную строку
        try {
          const { stdout, stderr } = await execAsync(
            `createdb -h ${process.env.DB_HOST} -p ${process.env.DB_PORT} -U ${process.env.DB_USER} ${dbName}`,
            { env: { PGPASSWORD: process.env.DB_PASSWORD } }
          );
          
          if (stderr && !stderr.includes('already exists')) {
            console.error('Ошибка при создании БД:', stderr);
            throw new Error(stderr);
          }
          
          console.log(`✅ База данных "${dbName}" успешно создана через командную строку!`);
        } catch (execError) {
          console.error('❌ Все способы создания БД не удались:', execError);
          throw execError;
        }
      }
    } else {
      console.log(`✅ База данных "${dbName}" уже существует.`);
    }

    // Закрываем админское соединение
    if (adminPool) {
      await adminPool.end();
      adminPool = null;
    }

    // Проверяем подключение к новой БД
    console.log(`🔍 Проверяем подключение к "${dbName}"...`);
    const testPool = new Pool({
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT || '5433'),
      database: dbName,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      connectionTimeoutMillis: 5000,
    });

    await testPool.query('SELECT 1');
    console.log(`✅ Подключение к "${dbName}" успешно!`);
    await testPool.end();

  } catch (error) {
    console.error('❌ Ошибка при создании базы данных:', error);
    throw error;
  } finally {
    // Гарантированно закрываем соединения
    if (adminPool) {
      try {
        await adminPool.end();
      } catch (e) {
        // Игнорируем ошибки закрытия
      }
    }
  }
}

// Запускаем создание БД
createDatabase()
  .then(() => {
    console.log('🎉 Инициализация базы данных завершена!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Ошибка инициализации:', error);
    process.exit(1);
  });