export interface Book {
  id: string;
  title: string;
  author: string;
  category: string;
  description: string;
  price: number; // MRP in INR
  discount: number; // percent
  rating: number;
  ratingCount: number;
  popularity: number;
  stock: number;
  isbn: string;
  cover: string;
  publisher: string;
  language: string;
  pages: number;
  pubDate: string; // YYYY-MM
  formats: string[];
  color: string;
  bestseller: boolean;
  trending: boolean;
  editorPick: boolean;
  addedAt: number;
}

export interface Category {
  name: string;
  icon: string;
  blurb: string;
}

export interface CartItem {
  id: string;
  qty: number;
  format?: string;
}

export interface Coupon {
  code: string;
  type: "percent" | "flat";
  value: number;
  minOrder: number;
  active: boolean;
  description: string;
  oncePerCustomer?: boolean;
}

export interface Review {
  id: string;
  bookId: string;
  name: string;
  rating: number;
  text: string;
  date: string;
  demo: boolean;
}

export interface Address {
  id: string;
  label: string;
  house: string;
  street: string;
  city: string;
  state: string;
  pin: string;
}

export interface Profile {
  name: string;
  email: string;
  phone: string;
  addresses: Address[];
}

export type DeliveryMethod = "standard" | "express";
export type PaymentMethod = "cod" | "upi" | "card";

export interface OrderItem {
  id: string;
  title: string;
  author: string;
  qty: number;
  price: number; // unit sale price
  mrp: number;
  format?: string;
  color: string;
  cover: string;
}

export interface Pricing {
  mrpTotal: number;
  saleTotal: number;
  savings: number;
  couponDiscount: number;
  shipping: number;
  total: number;
  couponNote?: string;
}

export interface Order {
  id: string;
  createdAt: string;
  customer: { name: string; email: string; phone: string };
  address: { house: string; street: string; city: string; state: string; pin: string };
  delivery: DeliveryMethod;
  payment: PaymentMethod;
  paymentStatus: string;
  items: OrderItem[];
  pricing: Pricing;
  coupon: string | null;
  status: number;
  history: (string | null)[];
}

export const ORDER_STATUSES = ["Order Placed", "Confirmed", "Packed", "Shipped", "Out for Delivery", "Delivered"] as const;
