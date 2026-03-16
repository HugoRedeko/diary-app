import pool from '../config/database';
import bcrypt from 'bcrypt';

export interface User {
  id: string;
  email: string;
  name?: string;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
}

export class UserModel {
  // Создание пользователя
  static async create(email: string, password: string, name?: string): Promise<Omit<User, 'passwordHash'>> {
    try {
      console.log('📝 Creating user:', email);
      const passwordHash = await bcrypt.hash(password, 10);
      
      const query = `
        INSERT INTO users (email, password_hash, name)
        VALUES ($1, $2, $3)
        RETURNING id, email, name, created_at as "createdAt", updated_at as "updatedAt"
      `;
      
      const result = await pool.query(query, [email, passwordHash, name]);
      console.log('✅ User created successfully:', result.rows[0].id);
      return result.rows[0];
    } catch (error) {
      console.error('❌ Error in UserModel.create:', error);
      throw error;
    }
  }

  // Поиск пользователя по email
  static async findByEmail(email: string): Promise<User | null> {
    try {
      console.log('🔍 Finding user by email:', email);
      
      const query = `
        SELECT id, email, password_hash as "passwordHash", name,
               created_at as "createdAt", updated_at as "updatedAt"
        FROM users
        WHERE email = $1
      `;
      
      const result = await pool.query(query, [email]);
      
      if (result.rows.length === 0) {
        console.log('❌ User not found:', email);
        return null;
      }
      
      console.log('✅ User found:', result.rows[0].id);
      return result.rows[0];
    } catch (error) {
      console.error('❌ Error in UserModel.findByEmail:', error);
      throw error;
    }
  }

  // Поиск пользователя по ID
  static async findById(id: string): Promise<Omit<User, 'passwordHash'> | null> {
    try {
      console.log('🔍 Finding user by ID:', id);
      
      const query = `
        SELECT id, email, name,
               created_at as "createdAt", updated_at as "updatedAt"
        FROM users
        WHERE id = $1
      `;
      
      const result = await pool.query(query, [id]);
      
      if (result.rows.length === 0) {
        console.log('❌ User not found by ID:', id);
        return null;
      }
      
      console.log('✅ User found by ID:', id);
      return result.rows[0];
    } catch (error) {
      console.error('❌ Error in UserModel.findById:', error);
      throw error;
    }
  }

  // Проверка пароля
  static async validatePassword(user: User, password: string): Promise<boolean> {
    try {
      console.log('🔐 Validating password for user:', user.email);
      const isValid = await bcrypt.compare(password, user.passwordHash);
      console.log('✅ Password validation result:', isValid);
      return isValid;
    } catch (error) {
      console.error('❌ Error in UserModel.validatePassword:', error);
      throw error;
    }
  }

  // Обновление данных пользователя
  static async update(id: string, data: Partial<Pick<User, 'name' | 'email'>>): Promise<Omit<User, 'passwordHash'> | null> {
    try {
      console.log('📝 Updating user:', id);
      
      const updates: string[] = [];
      const values: any[] = [];
      let paramCount = 1;

      if (data.name) {
        updates.push(`name = $${paramCount}`);
        values.push(data.name);
        paramCount++;
      }
      if (data.email) {
        updates.push(`email = $${paramCount}`);
        values.push(data.email);
        paramCount++;
      }

      if (updates.length === 0) return null;

      const query = `
        UPDATE users
        SET ${updates.join(', ')}
        WHERE id = $${paramCount}
        RETURNING id, email, name, created_at as "createdAt", updated_at as "updatedAt"
      `;
      
      values.push(id);
      
      const result = await pool.query(query, values);
      console.log('✅ User updated successfully:', id);
      return result.rows[0] || null;
    } catch (error) {
      console.error('❌ Error in UserModel.update:', error);
      throw error;
    }
  }
}