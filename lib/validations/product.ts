import { z } from 'zod';

export const productSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/, 'Slug must be lowercase with hyphens only'),
  description: z.string().optional(),
  short_description: z.string().max(160, 'Short description must be under 160 characters').optional(),
  category_id: z.string().uuid().nullable().optional(),
  base_price: z.number().min(0, 'Price must be positive'),
  is_active: z.boolean().default(true),
  is_featured: z.boolean().default(false),
  tags: z.array(z.string()).optional(),
});

export type ProductFormValues = z.infer<typeof productSchema>;

export const skuSchema = z.object({
  size: z.enum(['small', 'medium', 'large', 'family']),
  sku_code: z.string().min(3, 'SKU code is required'),
  price: z.number().min(0, 'Price must be positive'),
  stock_quantity: z.number().int().min(0, 'Stock cannot be negative'),
  weight_grams: z.number().int().positive().optional(),
  is_available: z.boolean().default(true),
});

export type SkuFormValues = z.infer<typeof skuSchema>;

export const productFilterSchema = z.object({
  q: z.string().optional(),
  category: z.string().optional(),
  min_price: z.coerce.number().optional(),
  max_price: z.coerce.number().optional(),
  size: z.enum(['small', 'medium', 'large', 'family']).optional(),
  page: z.coerce.number().int().positive().default(1),
  per_page: z.coerce.number().int().positive().max(50).default(12),
});

export type ProductFilterValues = z.infer<typeof productFilterSchema>;
