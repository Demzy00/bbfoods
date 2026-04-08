-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE public.profiles           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_skus       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.modifier_groups    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.modifiers          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.refunds            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_zones     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meal_deals         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons            ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- HELPER: check if current user is admin (DB-level, not JWT)
-- ============================================================
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT COALESCE(
    (SELECT is_admin FROM public.profiles WHERE id = auth.uid()),
    FALSE
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- ============================================================
-- PROFILES
-- ============================================================
CREATE POLICY "profiles_self_read" ON public.profiles
  FOR SELECT USING (id = auth.uid() OR public.is_admin());

CREATE POLICY "profiles_self_update" ON public.profiles
  FOR UPDATE USING (id = auth.uid());

CREATE POLICY "profiles_admin_all" ON public.profiles
  FOR ALL USING (public.is_admin());

-- ============================================================
-- CATEGORIES (public read, admin write)
-- ============================================================
CREATE POLICY "categories_public_read" ON public.categories
  FOR SELECT USING (is_active = TRUE OR public.is_admin());

CREATE POLICY "categories_admin_write" ON public.categories
  FOR ALL USING (public.is_admin());

-- ============================================================
-- PRODUCTS (public read active, admin all)
-- ============================================================
CREATE POLICY "products_public_read" ON public.products
  FOR SELECT USING (is_active = TRUE OR public.is_admin());

CREATE POLICY "products_admin_write" ON public.products
  FOR ALL USING (public.is_admin());

-- ============================================================
-- PRODUCT SKUs
-- ============================================================
CREATE POLICY "skus_public_read" ON public.product_skus
  FOR SELECT USING (TRUE);

CREATE POLICY "skus_admin_write" ON public.product_skus
  FOR ALL USING (public.is_admin());

-- ============================================================
-- PRODUCT IMAGES
-- ============================================================
CREATE POLICY "images_public_read" ON public.product_images
  FOR SELECT USING (TRUE);

CREATE POLICY "images_admin_write" ON public.product_images
  FOR ALL USING (public.is_admin());

-- ============================================================
-- MODIFIER GROUPS & MODIFIERS
-- ============================================================
CREATE POLICY "modifier_groups_public_read" ON public.modifier_groups
  FOR SELECT USING (TRUE);

CREATE POLICY "modifier_groups_admin_write" ON public.modifier_groups
  FOR ALL USING (public.is_admin());

CREATE POLICY "modifiers_public_read" ON public.modifiers
  FOR SELECT USING (TRUE);

CREATE POLICY "modifiers_admin_write" ON public.modifiers
  FOR ALL USING (public.is_admin());

-- ============================================================
-- MEAL DEALS
-- ============================================================
CREATE POLICY "meal_deals_public_read" ON public.meal_deals
  FOR SELECT USING (is_active = TRUE OR public.is_admin());

CREATE POLICY "meal_deals_admin_write" ON public.meal_deals
  FOR ALL USING (public.is_admin());

-- ============================================================
-- DELIVERY ZONES (public read, admin write)
-- ============================================================
CREATE POLICY "zones_public_read" ON public.delivery_zones
  FOR SELECT USING (is_active = TRUE OR public.is_admin());

CREATE POLICY "zones_admin_write" ON public.delivery_zones
  FOR ALL USING (public.is_admin());

-- ============================================================
-- ADDRESSES (own rows only)
-- ============================================================
CREATE POLICY "addresses_own" ON public.addresses
  FOR ALL USING (profile_id = auth.uid() OR public.is_admin());

-- ============================================================
-- ORDERS (own rows, admins see all)
-- ============================================================
CREATE POLICY "orders_own_read" ON public.orders
  FOR SELECT USING (profile_id = auth.uid() OR public.is_admin());

CREATE POLICY "orders_own_insert" ON public.orders
  FOR INSERT WITH CHECK (profile_id = auth.uid());

CREATE POLICY "orders_admin_update" ON public.orders
  FOR UPDATE USING (public.is_admin());

-- ============================================================
-- ORDER ITEMS (follow order ownership)
-- ============================================================
CREATE POLICY "order_items_own" ON public.order_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_id
        AND (o.profile_id = auth.uid() OR public.is_admin())
    )
  );

CREATE POLICY "order_items_insert" ON public.order_items
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_id AND o.profile_id = auth.uid()
    )
  );

-- ============================================================
-- REFUNDS (own orders, admin all)
-- ============================================================
CREATE POLICY "refunds_own_read" ON public.refunds
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_id
        AND (o.profile_id = auth.uid() OR public.is_admin())
    )
  );

CREATE POLICY "refunds_admin_write" ON public.refunds
  FOR ALL USING (public.is_admin());

-- ============================================================
-- ORDER STATUS HISTORY
-- ============================================================
CREATE POLICY "history_own_read" ON public.order_status_history
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_id
        AND (o.profile_id = auth.uid() OR public.is_admin())
    )
  );

CREATE POLICY "history_admin_write" ON public.order_status_history
  FOR ALL USING (public.is_admin());

-- ============================================================
-- COUPONS (admin only write, authenticated read)
-- ============================================================
CREATE POLICY "coupons_auth_read" ON public.coupons
  FOR SELECT USING (is_active = TRUE AND auth.uid() IS NOT NULL);

CREATE POLICY "coupons_admin_write" ON public.coupons
  FOR ALL USING (public.is_admin());
