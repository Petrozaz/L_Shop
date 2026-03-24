import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import { readDataFile, writeDataFile } from '../utils/fileUtils';
import { User } from '../models/User';
import { Product } from '../models/Product';

export const getCart = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId;
    if (!userId) {
      res.status(401).json({ error: 'Не авторизован' });
      return;
    }

    const users = await readDataFile<User[]>('users.json');
    const user = users.find(u => u.id === userId);
    
    if (!user) {
      res.status(404).json({ error: 'Пользователь не найден' });
      return;
    }

    const products = await readDataFile<Product[]>('products.json');
    
    const cartWithDetails = user.cart.map(item => {
      const product = products.find(p => p.id === item.productId);
      return {
        ...item,
        product: product || null
      };
    });

    res.json(cartWithDetails);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
};

export const addToCart = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId;
    const { productId, quantity = 1 } = req.body;

    if (!userId) {
      res.status(401).json({ error: 'Не авторизован' });
      return;
    }

    if (!productId) {
      res.status(400).json({ error: 'ID товара обязателен' });
      return;
    }

    const users = await readDataFile<User[]>('users.json');
    const userIndex = users.findIndex(u => u.id === userId);
    
    if (userIndex === -1) {
      res.status(404).json({ error: 'Пользователь не найден' });
      return;
    }

    // Проверка существования товара
    const products = await readDataFile<Product[]>('products.json');
    const product = products.find(p => p.id === productId);
    
    if (!product) {
      res.status(404).json({ error: 'Товар не найден' });
      return;
    }

    const user = users[userIndex];
    const existingItemIndex = user.cart.findIndex(item => item.productId === productId);

    if (existingItemIndex !== -1) {
      // Обновление количества
      user.cart[existingItemIndex].quantity += quantity;
    } else {
      // Добавление нового товара
      user.cart.push({ productId, quantity });
    }

    users[userIndex] = user;
    await writeDataFile('users.json', users);

    res.json({ message: 'Товар добавлен в корзину', cart: user.cart });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
};

export const updateCartItem = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId;
    const { productId } = req.params;
    const { quantity } = req.body;

    if (!userId) {
      res.status(401).json({ error: 'Не авторизован' });
      return;
    }

    if (!quantity || quantity < 1) {
      res.status(400).json({ error: 'Количество должно быть больше 0' });
      return;
    }

    const users = await readDataFile<User[]>('users.json');
    const userIndex = users.findIndex(u => u.id === userId);
    
    if (userIndex === -1) {
      res.status(404).json({ error: 'Пользователь не найден' });
      return;
    }

    const user = users[userIndex];
    const itemIndex = user.cart.findIndex(item => item.productId === productId);

    if (itemIndex === -1) {
      res.status(404).json({ error: 'Товар не найден в корзине' });
      return;
    }

    user.cart[itemIndex].quantity = quantity;
    users[userIndex] = user;
    await writeDataFile('users.json', users);

    res.json({ message: 'Корзина обновлена', cart: user.cart });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
};

export const removeFromCart = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId;
    const { productId } = req.params;

    if (!userId) {
      res.status(401).json({ error: 'Не авторизован' });
      return;
    }

    const users = await readDataFile<User[]>('users.json');
    const userIndex = users.findIndex(u => u.id === userId);
    
    if (userIndex === -1) {
      res.status(404).json({ error: 'Пользователь не найден' });
      return;
    }

    const user = users[userIndex];
    user.cart = user.cart.filter(item => item.productId !== productId);

    users[userIndex] = user;
    await writeDataFile('users.json', users);

    res.json({ message: 'Товар удален из корзины', cart: user.cart });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
};