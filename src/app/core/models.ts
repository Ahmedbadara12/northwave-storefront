export type Category = 'audio' | 'desk' | 'carry' | 'home';

export type OrderStatus = 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface ProductVariant {
  id: string;
  name: string;
  hex: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  name: string;
  tagline: string;
  description: string;
  category: Category;
  price: number;
  compareAtPrice?: number;
  rating: number;
  reviewCount: number;
  stock: number;
  badge?: 'New' | 'Bestseller' | 'Limited';
  image: string;
  variants: ProductVariant[];
  features: string[];
  specs: ProductSpec[];
  addedAt: string;
}

export interface CartLine {
  productId: string;
  variantId: string;
  qty: number;
}

export interface CartEntry extends CartLine {
  product: Product;
  variant: ProductVariant;
  lineTotal: number;
}

export interface Customer {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  variantName: string;
  image: string;
  unitPrice: number;
  qty: number;
}

export interface Order {
  id: string;
  createdAt: string;
  customer: Customer;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
  status: OrderStatus;
  promoCode?: string;
  notes?: string;
}

export interface CartTotals {
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
}
