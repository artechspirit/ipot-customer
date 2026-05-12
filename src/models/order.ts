export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "ready"
  | "served";

export interface OrderItemCustomization {
  option_id: number;
  quantity: number;
}

export interface OrderItem {
  menu_item_id: number;
  quantity: number;
  customizations: OrderItemCustomization[];
}

export interface OrderPayload {
  table_id: string;
  items: OrderItem[];
  customer_note?: string;
}

export interface OrderResponse {
  order_id: string;
  status: OrderStatus;
  estimated_preparation_time?: number; // in seconds
}
