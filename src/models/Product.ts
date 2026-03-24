export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: 'face' | 'eyes' | 'lips' | 'skincare' | 'fragrance' | 'hair' | 'body' | 'sets';
  subCategory?: string;
  brand: string;
  inStock: boolean;
  stockCount: number;
  image: string;
  rating: number;
  volume?: string;
  isNew?: boolean;
  isBestseller?: boolean;
  ingredients?: string[];
  usage?: string;
}