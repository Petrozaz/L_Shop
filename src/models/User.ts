export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  phone: string;
  createdAt: string;
  cart: CartItem[];
}

export interface CartItem {
  productId: string;
  quantity: number;
}