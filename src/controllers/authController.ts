import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { readDataFile, writeDataFile } from '../utils/fileUtils';
import { User } from '../models/User';

const JWT_SECRET = 'your-secret-key-change-this';

export const register = async (req: Request, res: Response) => {
  try {
    const { email, password, name, phone } = req.body;

    // Валидация
    if (!email || !password || !name) {
      res.status(400).json({ error: 'Email, пароль и имя обязательны' });
      return;
    }

    const users = await readDataFile<User[]>('users.json');

    // Проверка существующего пользователя
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      res.status(400).json({ error: 'Пользователь с таким email уже существует' });
      return;
    }

    // Хеширование пароля
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser: User = {
      id: uuidv4(),
      email,
      password: hashedPassword,
      name,
      phone: phone || '',
      createdAt: new Date().toISOString(),
      cart: []
    };

    users.push(newUser);
    await writeDataFile('users.json', users);

    // Создание JWT токена
    const token = jwt.sign({ userId: newUser.id }, JWT_SECRET, { expiresIn: '10m' });

    // Установка HTTP-only куки
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 10 * 60 * 1000 // 10 минут
    });

    res.status(201).json({ 
      message: 'Регистрация успешна',
      user: { id: newUser.id, email: newUser.email, name: newUser.name }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: 'Email и пароль обязательны' });
      return;
    }

    const users = await readDataFile<User[]>('users.json');
    const user = users.find(u => u.email === email);

    if (!user) {
      res.status(401).json({ error: 'Неверный email или пароль' });
      return;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      res.status(401).json({ error: 'Неверный email или пароль' });
      return;
    }

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '10m' });

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 10 * 60 * 1000
    });

    res.json({ 
      message: 'Вход выполнен успешно',
      user: { id: user.id, email: user.email, name: user.name }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
};

export const logout = (req: Request, res: Response) => {
  res.clearCookie('token');
  res.json({ message: 'Выход выполнен успешно' });
};

export const getCurrentUser = async (req: Request & { userId?: string }, res: Response) => {
  try {
    if (!req.userId) {
      res.status(401).json({ error: 'Не авторизован' });
      return;
    }

    const users = await readDataFile<User[]>('users.json');
    const user = users.find(u => u.id === req.userId);

    if (!user) {
      res.status(404).json({ error: 'Пользователь не найден' });
      return;
    }

    res.json({
      id: user.id,
      email: user.email,
      name: user.name,
      phone: user.phone
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
};