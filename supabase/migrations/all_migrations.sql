-- ============================================================
-- EXTENSIONS
-- ============================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ============================================================
-- ENUMS
-- ============================================================
CREATE TYPE order_status AS ENUM (
  'pending',
  'payment_pending',
  'paid',
  'confirmed',
  'preparing',
  'out_for_delivery',
  'delivered',
  'cancelled',
  'refunded',
  'partially_refunded'
);

CREATE TYPE payment_status AS ENUM (
  'pending',
  'success',
  'failed',
  'abandoned',
  'refunded'
);

CREATE TYPE product_size AS ENUM ('small', 'medium', 'large', 'family');

CREATE TYPE modifier_type AS ENUM ('add_on', 'removal', 'substitution', 'portion');

-- ============================================================
-- PROFILES (extends Supabase auth.users)
-- ============================================================
CREATE TABLE public.profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name   TEXT,
  phone       TEXT,
  avatar_url  TEXT,
  is_admin    BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- CATEGORIES
-- ============================================================
CREATE TABLE public.categories (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        TEXT NOT NULL UNIQUE,
  slug        TEXT NOT NULL UNIQUE,
  description TEXT,
  image_url   TEXT,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- PRODUCTS
-- ============================================================
CREATE TABLE public.products (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category_id       UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  name              TEXT NOT NULL,
  slug              TEXT NOT NULL UNIQUE,
  description       TEXT,
  short_description TEXT,
  base_price        NUMERIC(10,2) NOT NULL CHECK (base_price >= 0),
  is_active         BOOLEAN NOT NULL DEFAULT TRUE,
  is_featured       BOOLEAN NOT NULL DEFAULT FALSE,
  tags              TEXT[],
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- Full-text search vector
  search_vector     TSVECTOR GENERATED ALWAYS AS (
    to_tsvector('english',
      coalesce(name, '') || ' ' ||
      coalesce(description, '') || ' ' ||
      coalesce(short_description, '')
    )
  ) STORED
);

CREATE INDEX idx_products_search   ON public.products USING GIN (search_vector);
CREATE INDEX idx_products_category ON public.products (category_id);
CREATE INDEX idx_products_slug     ON public.products (slug);
CREATE INDEX idx_products_featured ON public.products (is_featured) WHERE is_featured = TRUE;

-- ============================================================
-- PRODUCT SKUs (size variants)
-- stock_quantity CHECK >= 0 prevents negative inventory
-- ============================================================
CREATE TABLE public.product_skus (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id     UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  size           product_size NOT NULL,
  sku_code       TEXT NOT NULL UNIQUE,           -- e.g. "BBF-JOLLOF-MED"
  price          NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  stock_quantity INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  weight_grams   INTEGER,
  is_available   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (product_id, size)
);

CREATE INDEX idx_skus_product ON public.product_skus (product_id);

-- ============================================================
-- PRODUCT IMAGES (Cloudinary)
-- ============================================================
CREATE TABLE public.product_images (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id    UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  cloudinary_id TEXT NOT NULL,
  url           TEXT NOT NULL,
  alt_text      TEXT,
  sort_order    INTEGER NOT NULL DEFAULT 0,
  is_primary    BOOLEAN NOT NULL DEFAULT FALSE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_product_images_product ON public.product_images (product_id);

-- ============================================================
-- MODIFIER GROUPS (food customizations)
-- ============================================================
CREATE TABLE public.modifier_groups (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id    UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  name          TEXT NOT NULL,                   -- e.g. "Extras", "Remove Ingredients"
  modifier_type modifier_type NOT NULL,
  is_required   BOOLEAN NOT NULL DEFAULT FALSE,
  min_select    INTEGER NOT NULL DEFAULT 0,
  max_select    INTEGER NOT NULL DEFAULT 1,
  sort_order    INTEGER NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.modifiers (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id     UUID NOT NULL REFERENCES public.modifier_groups(id) ON DELETE CASCADE,
  name         TEXT NOT NULL,                    -- e.g. "Extra Sauce", "No Onions"
  price_delta  NUMERIC(10,2) NOT NULL DEFAULT 0, -- negative for removals
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order   INTEGER NOT NULL DEFAULT 0,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_modifiers_group ON public.modifiers (group_id);

-- ============================================================
-- MEAL DEALS / UPSELLS ("Make it a Meal")
-- ============================================================
CREATE TABLE public.meal_deals (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        TEXT NOT NULL,
  description TEXT,
  price_delta NUMERIC(10,2) NOT NULL DEFAULT 0,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.meal_deal_items (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  meal_deal_id UUID NOT NULL REFERENCES public.meal_deals(id) ON DELETE CASCADE,
  product_id   UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  sku_id       UUID REFERENCES public.product_skus(id) ON DELETE SET NULL
);

-- ============================================================
-- ADDRESSES
-- ============================================================
CREATE TABLE public.addresses (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id    UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  label         TEXT NOT NULL DEFAULT 'Home',    -- "Home", "Work", etc.
  full_name     TEXT NOT NULL,
  phone         TEXT NOT NULL,
  address_line1 TEXT NOT NULL,
  address_line2 TEXT,
  city          TEXT NOT NULL,
  state         TEXT NOT NULL,
  country       TEXT NOT NULL DEFAULT 'NG',
  postal_code   TEXT,
  latitude      DOUBLE PRECISION,
  longitude     DOUBLE PRECISION,
  is_default    BOOLEAN NOT NULL DEFAULT FALSE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_addresses_profile ON public.addresses (profile_id);

-- ============================================================
-- DELIVERY ZONES
-- ============================================================
CREATE TABLE public.delivery_zones (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name             TEXT NOT NULL,
  center_latitude  DOUBLE PRECISION NOT NULL,
  center_longitude DOUBLE PRECISION NOT NULL,
  radius_km        NUMERIC(6,2) NOT NULL,
  base_fee         NUMERIC(10,2) NOT NULL,
  fee_per_km       NUMERIC(8,2) NOT NULL DEFAULT 0,
  min_order_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
  is_active        BOOLEAN NOT NULL DEFAULT TRUE,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- ORDERS
-- ============================================================
CREATE TABLE public.orders (
  id                   UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_number         TEXT NOT NULL UNIQUE,       -- Human-readable: "BBF-20260406-0001"
  profile_id           UUID REFERENCES public.profiles(id) ON DELETE SET NULL,

  -- Snapshot of delivery address at order time (survives address changes)
  delivery_address     JSONB NOT NULL,
  delivery_zone_id     UUID REFERENCES public.delivery_zones(id) ON DELETE SET NULL,
  delivery_fee         NUMERIC(10,2) NOT NULL DEFAULT 0,

  subtotal             NUMERIC(10,2) NOT NULL,
  discount_amount      NUMERIC(10,2) NOT NULL DEFAULT 0,
  total_amount         NUMERIC(10,2) NOT NULL,

  order_status         order_status NOT NULL DEFAULT 'pending',
  payment_status       payment_status NOT NULL DEFAULT 'pending',

  -- Paystack fields
  paystack_reference   TEXT UNIQUE,
  paystack_access_code TEXT,

  notes                TEXT,
  estimated_delivery   TIMESTAMPTZ,
  delivered_at         TIMESTAMPTZ,
  cancelled_at         TIMESTAMPTZ,
  cancellation_reason  TEXT,

  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_orders_profile      ON public.orders (profile_id);
CREATE INDEX idx_orders_status       ON public.orders (order_status);
CREATE INDEX idx_orders_payment      ON public.orders (payment_status);
CREATE INDEX idx_orders_paystack_ref ON public.orders (paystack_reference);
CREATE INDEX idx_orders_created      ON public.orders (created_at DESC);

-- ============================================================
-- ORDER ITEMS
-- Price/name snapshots — survive catalog changes
-- ============================================================
CREATE TABLE public.order_items (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id     UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id   UUID REFERENCES public.products(id) ON DELETE SET NULL,
  sku_id       UUID REFERENCES public.product_skus(id) ON DELETE SET NULL,

  -- Snapshots
  product_name TEXT NOT NULL,
  sku_code     TEXT NOT NULL,
  size         product_size NOT NULL,
  unit_price   NUMERIC(10,2) NOT NULL,
  quantity     INTEGER NOT NULL CHECK (quantity > 0),
  modifiers    JSONB NOT NULL DEFAULT '[]',        -- [{name, price_delta}]
  meal_deal    JSONB,                              -- snapshot if meal deal applied
  line_total   NUMERIC(10,2) NOT NULL,

  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_order_items_order ON public.order_items (order_id);

-- ============================================================
-- REFUNDS
-- ============================================================
CREATE TABLE public.refunds (
  id                 UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id           UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  amount             NUMERIC(10,2) NOT NULL CHECK (amount > 0),
  reason             TEXT NOT NULL,
  paystack_refund_id TEXT UNIQUE,
  status             TEXT NOT NULL DEFAULT 'pending',
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- ORDER STATUS HISTORY (audit trail)
-- ============================================================
CREATE TABLE public.order_status_history (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id   UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  old_status order_status,
  new_status order_status NOT NULL,
  changed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  note       TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- COUPONS
-- ============================================================
CREATE TABLE public.coupons (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code             TEXT NOT NULL UNIQUE,
  discount_type    TEXT NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value   NUMERIC(10,2) NOT NULL,
  min_order_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
  max_uses         INTEGER,
  uses_count       INTEGER NOT NULL DEFAULT 0,
  expires_at       TIMESTAMPTZ,
  is_active        BOOLEAN NOT NULL DEFAULT TRUE,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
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
-- ============================================================
-- STOCK DECREMENT TRIGGER
-- Atomically decrements stock on order item insert.
-- Raises exception if stock would go negative (concurrency-safe).
-- ============================================================
CREATE OR REPLACE FUNCTION public.decrement_stock()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.product_skus
  SET stock_quantity = stock_quantity - NEW.quantity
  WHERE id = NEW.sku_id
    AND stock_quantity >= NEW.quantity;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Insufficient stock for SKU %', NEW.sku_id
      USING ERRCODE = 'P0001';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_decrement_stock
  AFTER INSERT ON public.order_items
  FOR EACH ROW
  EXECUTE FUNCTION public.decrement_stock();

-- ============================================================
-- STOCK RESTORE TRIGGER
-- Restores stock when an order is cancelled or refunded.
-- ============================================================
CREATE OR REPLACE FUNCTION public.restore_stock_on_cancel()
RETURNS TRIGGER AS $$
BEGIN
  -- Restore stock only when transitioning INTO cancelled/refunded
  IF NEW.order_status IN ('cancelled', 'refunded')
     AND OLD.order_status NOT IN ('cancelled', 'refunded') THEN
    UPDATE public.product_skus ps
    SET stock_quantity = ps.stock_quantity + oi.quantity
    FROM public.order_items oi
    WHERE oi.order_id = NEW.id
      AND oi.sku_id = ps.id;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_restore_stock_on_cancel
  AFTER UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.restore_stock_on_cancel();

-- ============================================================
-- AUTO-CREATE PROFILE ON SIGNUP
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- AUTO updated_at TIMESTAMPS
-- ============================================================
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER set_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER set_addresses_updated_at
  BEFORE UPDATE ON public.addresses
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================
-- ORDER STATUS HISTORY — auto-insert on status change
-- ============================================================
CREATE OR REPLACE FUNCTION public.log_order_status_change()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.order_status IS DISTINCT FROM NEW.order_status THEN
    INSERT INTO public.order_status_history (order_id, old_status, new_status)
    VALUES (NEW.id, OLD.order_status, NEW.order_status);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_log_order_status
  AFTER UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.log_order_status_change();

-- ============================================================
-- GENERATE HUMAN-READABLE ORDER NUMBER
-- Format: BBF-YYYYMMDD-NNNN (padded sequence per day)
-- ============================================================
CREATE OR REPLACE FUNCTION public.generate_order_number()
RETURNS TRIGGER AS $$
DECLARE
  today       TEXT := TO_CHAR(NOW(), 'YYYYMMDD');
  daily_count INTEGER;
BEGIN
  SELECT COUNT(*) + 1
  INTO daily_count
  FROM public.orders
  WHERE created_at::DATE = NOW()::DATE;

  NEW.order_number := 'BBF-' || today || '-' || LPAD(daily_count::TEXT, 4, '0');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_generate_order_number
  BEFORE INSERT ON public.orders
  FOR EACH ROW
  WHEN (NEW.order_number IS NULL OR NEW.order_number = '')
  EXECUTE FUNCTION public.generate_order_number();
