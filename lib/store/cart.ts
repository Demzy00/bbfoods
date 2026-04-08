import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface SelectedModifier {
  id: string;
  name: string;
  priceDelta: number;
}

export interface MealDealSnapshot {
  id: string;
  name: string;
  priceDelta: number;
}

export interface CartItem {
  /** Unique per cart line — same SKU + different modifiers = different lines */
  cartItemId: string;
  productId: string;
  skuId: string;
  productName: string;
  skuCode: string;
  size: 'small' | 'medium' | 'large' | 'family';
  unitPrice: number;
  quantity: number;
  modifiers: SelectedModifier[];
  mealDeal: MealDealSnapshot | null;
  imageUrl: string;
  slug: string;
}

interface CartState {
  items: CartItem[];
  couponCode: string | null;
  couponDiscount: number;

  // ── Actions ───────────────────────────────────────────────
  addItem: (item: Omit<CartItem, 'cartItemId'>) => void;
  removeItem: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;
  applyCoupon: (code: string, discountAmount: number) => void;
  removeCoupon: () => void;

  // ── Computed selectors (stable references, computed on call) ─
  totalItems: () => number;
  subtotal: () => number;
  total: (deliveryFee?: number) => number;
}

function computeLinePrice(item: CartItem): number {
  const modifierTotal = item.modifiers.reduce((s, m) => s + m.priceDelta, 0);
  const mealDelta = item.mealDeal?.priceDelta ?? 0;
  return (item.unitPrice + modifierTotal + mealDelta) * item.quantity;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      couponCode: null,
      couponDiscount: 0,

      addItem: (item) => {
        const cartItemId = crypto.randomUUID();
        set((state) => ({
          items: [...state.items, { ...item, cartItemId }],
        }));
      },

      removeItem: (cartItemId) =>
        set((state) => ({
          items: state.items.filter((i) => i.cartItemId !== cartItemId),
        })),

      updateQuantity: (cartItemId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(cartItemId);
          return;
        }
        set((state) => ({
          items: state.items.map((i) =>
            i.cartItemId === cartItemId ? { ...i, quantity } : i
          ),
        }));
      },

      clearCart: () => set({ items: [], couponCode: null, couponDiscount: 0 }),

      applyCoupon: (code, discountAmount) =>
        set({ couponCode: code, couponDiscount: discountAmount }),

      removeCoupon: () => set({ couponCode: null, couponDiscount: 0 }),

      totalItems: () =>
        get().items.reduce((sum, i) => sum + i.quantity, 0),

      subtotal: () =>
        get().items.reduce((sum, i) => sum + computeLinePrice(i), 0),

      total: (deliveryFee = 0) => {
        const { couponDiscount } = get();
        const sub = get().subtotal();
        return Math.max(0, sub - couponDiscount + deliveryFee);
      },
    }),
    {
      name: 'brownbag-cart',
      storage: createJSONStorage(() => localStorage),
      // Only persist items and coupon — recomputed values are not stored
      partialize: (state) => ({
        items: state.items,
        couponCode: state.couponCode,
        couponDiscount: state.couponDiscount,
      }),
    }
  )
);
