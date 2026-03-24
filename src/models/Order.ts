export interface Order {
  id: string;
  userId: string;
  items: {
    productId: string;
    name: string;
    price: number;
    quantity: number;
  }[];
  totalAmount: number;
  deliveryAddress: {
    street: string;
    city: string;
    postalCode: string;
    country: string;
  };
  contactPhone: string;
  contactEmail: string;
  paymentMethod: 'card' | 'cash' | 'online';
  status: 'pending' | 'paid' | 'shipped' | 'delivered';
  createdAt: string;
}