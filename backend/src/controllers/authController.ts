import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { UserModel } from '../models/User';
import { AuthRequest } from '../types';

export class AuthController {
  // Регистрация
  static async register(req: Request, res: Response): Promise<void> {
    try {
      console.log('📝 Register attempt:', { email: req.body.email, name: req.body.name });
      
      const { email, password, name } = req.body;

      // Проверяем обязательные поля
      if (!email || !password) {
        console.log('❌ Missing required fields');
        res.status(400).json({ error: 'Email and password are required' });
        return;
      }

      // Проверяем, существует ли пользователь
      const existingUser = await UserModel.findByEmail(email);
      if (existingUser) {
        console.log('❌ User already exists:', email);
        res.status(400).json({ error: 'User already exists' });
        return;
      }

      // Создаем пользователя
      const user = await UserModel.create(email, password, name);
      console.log('✅ User created:', user.id, user.email);

      // Создаем JWT
      const jwtSecret = process.env.JWT_SECRET;
      if (!jwtSecret) {
        console.error('❌ JWT_SECRET is not defined');
        throw new Error('JWT_SECRET is not defined');
      }

      const token = jwt.sign(
        { id: user.id, email: user.email },
        jwtSecret,
        { expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as jwt.SignOptions['expiresIn'] }
      );

      console.log('✅ Login successful for:', user.email);
      res.status(201).json({ user, token });
    } catch (error) {
      console.error('❌ Error registering user:', error);
      res.status(500).json({ error: 'Internal server error: ' + (error instanceof Error ? error.message : 'Unknown error') });
    }
  }

  // Вход
  static async login(req: Request, res: Response): Promise<void> {
    try {
      console.log('🔑 Login attempt:', { email: req.body.email });
      
      const { email, password } = req.body;

      // Проверяем обязательные поля
      if (!email || !password) {
        console.log('❌ Missing credentials');
        res.status(400).json({ error: 'Email and password are required' });
        return;
      }

      // Ищем пользователя
      const user = await UserModel.findByEmail(email);
      if (!user) {
        console.log('❌ User not found:', email);
        res.status(401).json({ error: 'Invalid credentials' });
        return;
      }

      console.log('✅ User found:', user.id, user.email);

      // Проверяем пароль
      const isValid = await UserModel.validatePassword(user, password);
      if (!isValid) {
        console.log('❌ Invalid password for user:', email);
        res.status(401).json({ error: 'Invalid credentials' });
        return;
      }

      console.log('✅ Password valid for user:', email);

      // Создаем JWT
      const jwtSecret = process.env.JWT_SECRET;
      if (!jwtSecret) {
        console.error('❌ JWT_SECRET is not defined');
        throw new Error('JWT_SECRET is not defined');
      }

      const token = jwt.sign(
        { id: user.id, email: user.email },
        jwtSecret,
        { expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as jwt.SignOptions['expiresIn'] }
      );

      // Убираем passwordHash из ответа
      const { passwordHash, ...userWithoutPassword } = user;

      console.log('✅ Login successful for:', user.email);
      res.json({ user: userWithoutPassword, token });
    } catch (error) {
      console.error('❌ Error logging in:', error);
      res.status(500).json({ error: 'Internal server error: ' + (error instanceof Error ? error.message : 'Unknown error') });
    }
  }

  // Получение текущего пользователя
  static async me(req: AuthRequest, res: Response): Promise<void> {
    try {
      console.log('👤 Getting current user');
      
      const userId = req.user?.id;
      if (!userId) {
        console.log('❌ No user ID in request');
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const user = await UserModel.findById(userId);
      if (!user) {
        console.log('❌ User not found:', userId);
        res.status(404).json({ error: 'User not found' });
        return;
      }

      console.log('✅ User found:', user.email);
      res.json(user);
    } catch (error) {
      console.error('❌ Error getting user:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}