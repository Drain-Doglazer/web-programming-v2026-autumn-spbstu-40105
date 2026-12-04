export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  color: string;
  rating: number;
  popularity: number;
  createdAt: string;
  isNew: boolean;
  isHit: boolean;
  image: string;
  description: string;
  specs: Record<string, string>;
  tags: string[];
}

export interface User {
  id: string;
  username: string;
  name: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export type DeliveryType = 'pickup' | 'delivery';
export type PaymentMethod = 'card' | 'cash';

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  number: number;
  userId: string;
  createdAt: string;
  items: OrderItem[];
  itemsCount: number;
  total: number;
  phone: string;
  email: string;
  deliveryType: DeliveryType;
  address: string;
  paymentMethod: PaymentMethod;
  packaging: boolean;
}

export interface CatalogFilters {
  priceFrom: string;
  priceTo: string;
  categories: string[];
  colors: string[];
}

export interface OrderPayload {
  items: { productId: string; quantity: number }[];
  phone: string;
  email?: string;
  deliveryType: DeliveryType;
  address?: string;
  paymentMethod: PaymentMethod;
  packaging: boolean;
}
