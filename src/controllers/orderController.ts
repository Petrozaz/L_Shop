import { Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { AuthRequest } from '../middleware/authMiddleware';
import { readDataFile, writeDataFile } from '../utils/fileUtils';
import { User } from '../models/User';
import { Product } from '../models/Product';
import { Order } from '../models/Order';

export const createOrder = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId;
    const { deliveryAddress, contactPhone, contactEmail, paymentMethod } = req.body;

    if (!userId) {
      res.status(401).json({ error: 'Не авторизован' });
      return;
    }

    // Валидация
    if (!deliveryAddress || !contactPhone || !paymentMethod) {
      res.status(400).json({ error: 'Не все обязательные поля заполнены' });
      return;
    }

    const users = await readDataFile<User[]>('users.json');
    const user = users.find(u => u.id === userId);
    
    if (!user) {
      res.status(404).json({ error: 'Пользователь не найден' });
      return;
    }

    if (user.cart.length === 0) {
      res.status(400).json({ error: 'Корзина пуста' });
      return;
    }

    const products = await readDataFile<Product[]>('products.json');
    
    // Подготовка товаров для заказа
    const orderItems = user.cart.map(item => {
      const product = products.find(p => p.id === item.productId);
      return {
        productId: item.productId,
        name: product?.name || 'Неизвестный товар',
        price: product?.price || 0,
        quantity: item.quantity
      };
    });

    const totalAmount = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const order: Order = {
      id: uuidv4(),
      userId,
      items: orderItems,
      totalAmount,
      deliveryAddress,
      contactPhone,
      contactEmail: contactEmail || user.email,
      paymentMethod,
      status: 'paid', // Сразу оплачен (упрощение)
      createdAt: new Date().toISOString()
    };

    // Сохранение заказа
    const orders = await readDataFile<Order[]>('orders.json');
    orders.push(order);
    await writeDataFile('orders.json', orders);

    // Очистка корзины пользователя
    user.cart = [];
    await writeDataFile('users.json', users);

    // Обновление остатков товаров
    for (const item of user.cart) {
      const product = products.find(p => p.id === item.productId);
      if (product) {
        product.stockCount -= item.quantity;
      }
    }
    await writeDataFile('products.json', products);

    res.status(201).json({ 
      message: 'Заказ успешно оформлен', 
      order: {
        id: order.id,
        totalAmount: order.totalAmount,
        status: order.status
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
};

export const getUserOrders = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId;

    if (!userId) {
      res.status(401).json({ error: 'Не авторизован' });
      return;
    }

    const orders = await readDataFile<Order[]>('orders.json');
    const userOrders = orders.filter(o => o.userId === userId);

    res.json(userOrders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
};

export const getOrderById = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId;
    const { id } = req.params;

    if (!userId) {
      res.status(401).json({ error: 'Не авторизован' });
      return;
    }

    const orders = await readDataFile<Order[]>('orders.json');
    const order = orders.find(o => o.id === id);

    if (!order) {
      res.status(404).json({ error: 'Заказ не найден' });
      return;
    }

    // Проверка, что заказ принадлежит пользователю
    if (order.userId !== userId) {
      res.status(403).json({ error: 'Доступ запрещен' });
      return;
    }

    res.json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
};