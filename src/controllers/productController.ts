import { Request, Response } from 'express';
import { readDataFile } from '../utils/fileUtils';
import { Product } from '../models/Product';

export const getProducts = async (req: Request, res: Response) => {
  try {
    const products = await readDataFile<Product[]>('products.json');
    
    // Параметры запроса
    const { search, category, brand, sort, inStock } = req.query;
    
    let filteredProducts = [...products];
    
    // Поиск по имени/описанию
    if (search) {
      const searchStr = String(search).toLowerCase();
      filteredProducts = filteredProducts.filter(p => 
        p.name.toLowerCase().includes(searchStr) || 
        p.description.toLowerCase().includes(searchStr) ||
        p.brand.toLowerCase().includes(searchStr)
      );
    }
    
    // Фильтр по категории
    if (category) {
      filteredProducts = filteredProducts.filter(p => p.category === category);
    }
    
    // Фильтр по бренду
    if (brand) {
      filteredProducts = filteredProducts.filter(p => p.brand === brand);
    }
    
    // Фильтр по наличию
    if (inStock === 'true') {
      filteredProducts = filteredProducts.filter(p => p.inStock && p.stockCount > 0);
    }
    
    // Сортировка
    if (sort) {
      switch (sort) {
        case 'price_asc':
          filteredProducts.sort((a, b) => a.price - b.price);
          break;
        case 'price_desc':
          filteredProducts.sort((a, b) => b.price - a.price);
          break;
        case 'rating_desc':
          filteredProducts.sort((a, b) => b.rating - a.rating);
          break;
        case 'name_asc':
          filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
          break;
      }
    }
    
    res.json(filteredProducts);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
};

export const getProductById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const products = await readDataFile<Product[]>('products.json');
    const product = products.find(p => p.id === id);
    
    if (!product) {
      res.status(404).json({ error: 'Товар не найден' });
      return;
    }
    
    res.json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
};

export const getCategories = async (req: Request, res: Response) => {
  try {
    const products = await readDataFile<Product[]>('products.json');
    const categories = [...new Set(products.map(p => p.category))];
    res.json(categories);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
};

export const getBrands = async (req: Request, res: Response) => {
  try {
    const products = await readDataFile<Product[]>('products.json');
    const brands = [...new Set(products.map(p => p.brand))];
    res.json(brands);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
};