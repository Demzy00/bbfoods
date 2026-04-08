import { z } from 'zod';

export const addressSchema = z.object({
  label: z.string().min(1, 'Label is required'),
  full_name: z.string().min(2, 'Full name is required'),
  phone: z
    .string()
    .min(10, 'Enter a valid phone number')
    .regex(/^(\+?234|0)[789]\d{9}$/, 'Enter a valid Nigerian phone number'),
  address_line1: z.string().min(5, 'Address is required'),
  address_line2: z.string().optional(),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  country: z.string().default('NG'),
  postal_code: z.string().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  is_default: z.boolean().default(false),
});

export type AddressFormValues = z.infer<typeof addressSchema>;

export const checkoutDeliverySchema = addressSchema.extend({
  delivery_zone_id: z.string().uuid('Please select a valid delivery zone'),
  delivery_fee: z.number().min(0),
});

export type CheckoutDeliveryValues = z.infer<typeof checkoutDeliverySchema>;

export const checkoutReviewSchema = z.object({
  notes: z.string().max(500, 'Notes must be under 500 characters').optional(),
  coupon_code: z.string().optional(),
});

export type CheckoutReviewValues = z.infer<typeof checkoutReviewSchema>;
