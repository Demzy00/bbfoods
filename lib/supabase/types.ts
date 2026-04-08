/**
 * Placeholder DB types.
 *
 * Replace by running:
 *   npx supabase gen types typescript --linked > lib/supabase/types.ts
 *
 * This file uses `unknown` as the generic so TypeScript doesn't infer `never`
 * on query results before the real types are generated. Once you run the CLI
 * command above, all query results will be fully typed automatically.
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Database = any;

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

// ── Explicit row interfaces for use in Server Components ────────────────────
// These match the SQL schema exactly. Use them to type `.data` results where
// TypeScript cannot infer from the placeholder Database = any.

export type OrderStatus =
  | 'pending'
  | 'payment_pending'
  | 'paid'
  | 'confirmed'
  | 'preparing'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'
  | 'refunded'
  | 'partially_refunded';

export type PaymentStatus = 'pending' | 'success' | 'failed' | 'abandoned' | 'refunded';
export type ProductSize = 'small' | 'medium' | 'large' | 'family';
export type ModifierType = 'add_on' | 'removal' | 'substitution' | 'portion';

export interface Profile {
  id: string;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  is_admin: boolean;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

export interface Product {
  id: string;
  category_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  short_description: string | null;
  base_price: number;
  is_active: boolean;
  is_featured: boolean;
  tags: string[] | null;
  created_at: string;
  updated_at: string;
}

export interface ProductSku {
  id: string;
  product_id: string;
  size: ProductSize;
  sku_code: string;
  price: number;
  stock_quantity: number;
  weight_grams: number | null;
  is_available: boolean;
  created_at: string;
}

export interface ProductImage {
  id: string;
  product_id: string;
  cloudinary_id: string;
  url: string;
  alt_text: string | null;
  sort_order: number;
  is_primary: boolean;
  created_at: string;
}

export interface ModifierGroup {
  id: string;
  product_id: string;
  name: string;
  modifier_type: ModifierType;
  is_required: boolean;
  min_select: number;
  max_select: number;
  sort_order: number;
  created_at: string;
  modifiers?: Modifier[];
}

export interface Modifier {
  id: string;
  group_id: string;
  name: string;
  price_delta: number;
  is_available: boolean;
  sort_order: number;
  created_at: string;
}

export interface Address {
  id: string;
  profile_id: string;
  label: string;
  full_name: string;
  phone: string;
  address_line1: string;
  address_line2: string | null;
  city: string;
  state: string;
  country: string;
  postal_code: string | null;
  latitude: number | null;
  longitude: number | null;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export interface DeliveryZone {
  id: string;
  name: string;
  center_latitude: number;
  center_longitude: number;
  radius_km: number;
  base_fee: number;
  fee_per_km: number;
  min_order_amount: number;
  is_active: boolean;
  created_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  profile_id: string | null;
  delivery_address: Json;
  delivery_zone_id: string | null;
  delivery_fee: number;
  subtotal: number;
  discount_amount: number;
  total_amount: number;
  order_status: OrderStatus;
  payment_status: PaymentStatus;
  paystack_reference: string | null;
  paystack_access_code: string | null;
  notes: string | null;
  estimated_delivery: string | null;
  delivered_at: string | null;
  cancelled_at: string | null;
  cancellation_reason: string | null;
  created_at: string;
  updated_at: string;
  // Joined fields
  profiles?: Pick<Profile, 'full_name' | 'phone'> | null;
  order_items?: OrderItem[];
  order_status_history?: OrderStatusHistory[];
  refunds?: Refund[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  sku_id: string | null;
  product_name: string;
  sku_code: string;
  size: ProductSize;
  unit_price: number;
  quantity: number;
  modifiers: Json;
  meal_deal: Json | null;
  line_total: number;
  created_at: string;
}

export interface Refund {
  id: string;
  order_id: string;
  amount: number;
  reason: string;
  paystack_refund_id: string | null;
  status: string;
  created_at: string;
}

export interface OrderStatusHistory {
  id: string;
  order_id: string;
  old_status: string | null;
  new_status: string;
  changed_by: string | null;
  note: string | null;
  created_at: string;
}

export interface Coupon {
  id: string;
  code: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  min_order_amount: number;
  max_uses: number | null;
  uses_count: number;
  expires_at: string | null;
  is_active: boolean;
  created_at: string;
}

export interface MealDeal {
  id: string;
  name: string;
  description: string | null;
  price_delta: number;
  is_active: boolean;
  created_at: string;
}
