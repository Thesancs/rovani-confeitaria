export type Category = { id: string; name: string; sort: number };

export type Product = {
  id: string;
  slug: string;
  name: string;
  description: string;
  category_id: string;
  price_cents: number | null;
  unit_label: string;
  image_url: string | null;
  image_path?: string | null;
  badge: string | null;
  caption?: string | null;
  active: boolean;
  featured: boolean;
  sort: number;
};

export type OrderItem = {
  product_id: string;
  name: string;
  quantity: number;
  unit_label: string;
  price_cents: number | null;
};

export type OrderStatus = "novo" | "confirmado" | "entregue" | "cancelado";

export type Order = {
  id: string;
  ref: string;
  customer_name: string;
  customer_phone: string;
  fulfillment: "retirada" | "entrega";
  neighborhood: string | null;
  wanted_date: string | null;
  notes: string | null;
  items: OrderItem[];
  total_cents: number;
  has_unpriced: boolean;
  status: OrderStatus;
  utm_source: string | null;
  created_at: string;
};

export const EVENT_TYPES = ["page_view", "product_view", "add_to_cart", "checkout_open", "order_created"] as const;
export type EventType = (typeof EVENT_TYPES)[number];
