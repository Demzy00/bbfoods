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
