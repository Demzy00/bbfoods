-- ============================================================
-- BrownBag Foods — Seed Data
-- Run in Supabase SQL Editor after all_migrations.sql
-- ============================================================

-- ── CATEGORIES ───────────────────────────────────────────────
INSERT INTO public.categories (name, slug, description, sort_order) VALUES
  ('Rice Dishes',     'rice-dishes',     'Flavourful Nigerian rice dishes',           1),
  ('Soups & Stews',   'soups-stews',     'Hearty soups and slow-cooked stews',        2),
  ('Proteins',        'proteins',        'Grilled, fried, and peppered proteins',     3),
  ('Small Chops',     'small-chops',     'Party favourites and finger foods',         4),
  ('Swallows',        'swallows',        'Eba, fufu, amala and more',                 5),
  ('Drinks',          'drinks',          'Nigerian drinks and chilled beverages',     6);

-- ── PRODUCTS ────────────────────────────────────────────────
-- Rice Dishes
INSERT INTO public.products (category_id, name, slug, description, short_description, base_price, is_active, is_featured, tags)
SELECT id, 'Jollof Rice',        'jollof-rice',
  'Our signature party jollof rice, slow-cooked over firewood for that smoky flavour. Served with your choice of protein.',
  'Smoky firewood jollof rice', 3500.00, TRUE, TRUE, ARRAY['bestseller','rice','party']
FROM public.categories WHERE slug = 'rice-dishes';

INSERT INTO public.products (category_id, name, slug, description, short_description, base_price, is_active, is_featured, tags)
SELECT id, 'Fried Rice',         'fried-rice',
  'Nigerian-style fried rice loaded with mixed vegetables, liver, and prawns. A classic crowd pleaser.',
  'Nigerian fried rice with liver & prawns', 3200.00, TRUE, FALSE, ARRAY['rice','classic']
FROM public.categories WHERE slug = 'rice-dishes';

INSERT INTO public.products (category_id, name, slug, description, short_description, base_price, is_active, is_featured, tags)
SELECT id, 'Coconut Rice',       'coconut-rice',
  'Aromatic long-grain rice cooked in coconut milk with bay leaves and spices. Rich, creamy, and fragrant.',
  'Creamy coconut milk rice', 3800.00, TRUE, TRUE, ARRAY['rice','coconut','special']
FROM public.categories WHERE slug = 'rice-dishes';

-- Soups & Stews
INSERT INTO public.products (category_id, name, slug, description, short_description, base_price, is_active, is_featured, tags)
SELECT id, 'Egusi Soup',         'egusi-soup',
  'Ground melon seed soup cooked with assorted meat, stockfish, and leafy vegetables in a rich palm oil base.',
  'Classic melon seed soup', 4500.00, TRUE, TRUE, ARRAY['soup','egusi','traditional']
FROM public.categories WHERE slug = 'soups-stews';

INSERT INTO public.products (category_id, name, slug, description, short_description, base_price, is_active, is_featured, tags)
SELECT id, 'Afang Soup',         'afang-soup',
  'A rich Cross River delicacy made with afang leaves, water leaves, assorted meat, and periwinkles.',
  'Cross River afang delicacy', 5000.00, TRUE, FALSE, ARRAY['soup','afang','traditional']
FROM public.categories WHERE slug = 'soups-stews';

INSERT INTO public.products (category_id, name, slug, description, short_description, base_price, is_active, is_featured, tags)
SELECT id, 'Banga Soup',         'banga-soup',
  'Delta-style palm nut soup slow-cooked with fresh fish, ede leaves, and aromatic spices.',
  'Delta palm nut soup', 4800.00, TRUE, FALSE, ARRAY['soup','banga','delta']
FROM public.categories WHERE slug = 'soups-stews';

-- Proteins
INSERT INTO public.products (category_id, name, slug, description, short_description, base_price, is_active, is_featured, tags)
SELECT id, 'Peppered Chicken',   'peppered-chicken',
  'Juicy oven-roasted chicken coated in our signature peppered sauce. Spicy, sticky, and finger-licking good.',
  'Spicy peppered chicken', 4200.00, TRUE, TRUE, ARRAY['protein','chicken','spicy','bestseller']
FROM public.categories WHERE slug = 'proteins';

INSERT INTO public.products (category_id, name, slug, description, short_description, base_price, is_active, is_featured, tags)
SELECT id, 'Grilled Fish',       'grilled-fish',
  'Whole tilapia or croaker marinated in Nigerian pepper mix and grilled to perfection. Served with spicy sauce.',
  'Whole grilled pepper fish', 5500.00, TRUE, TRUE, ARRAY['protein','fish','grilled']
FROM public.categories WHERE slug = 'proteins';

INSERT INTO public.products (category_id, name, slug, description, short_description, base_price, is_active, is_featured, tags)
SELECT id, 'Suya',               'suya',
  'Thin-sliced beef skewers coated in groundnut spice mix (yaji) and grilled over open flame. A Nigerian street food classic.',
  'Grilled beef skewers with yaji', 2500.00, TRUE, FALSE, ARRAY['protein','beef','suya','street-food']
FROM public.categories WHERE slug = 'proteins';

-- Small Chops
INSERT INTO public.products (category_id, name, slug, description, short_description, base_price, is_active, is_featured, tags)
SELECT id, 'Small Chops Platter','small-chops-platter',
  'A generous party platter of puff puff, samosa, spring rolls, and peppered gizzard. Perfect for events.',
  'Party platter: puff puff, samosa, spring rolls', 8500.00, TRUE, TRUE, ARRAY['small-chops','party','platter']
FROM public.categories WHERE slug = 'small-chops';

INSERT INTO public.products (category_id, name, slug, description, short_description, base_price, is_active, is_featured, tags)
SELECT id, 'Puff Puff',          'puff-puff',
  'Soft, pillowy deep-fried dough balls lightly sweetened. A Nigerian childhood favourite.',
  'Sweet fried dough balls', 1500.00, TRUE, FALSE, ARRAY['small-chops','puff-puff','snack']
FROM public.categories WHERE slug = 'small-chops';

-- Swallows
INSERT INTO public.products (category_id, name, slug, description, short_description, base_price, is_active, is_featured, tags)
SELECT id, 'Eba',                'eba',
  'Smooth cassava flour swallow made from garri. The perfect companion to any Nigerian soup.',
  'Cassava flour swallow', 800.00, TRUE, FALSE, ARRAY['swallow','eba','cassava']
FROM public.categories WHERE slug = 'swallows';

INSERT INTO public.products (category_id, name, slug, description, short_description, base_price, is_active, is_featured, tags)
SELECT id, 'Amala',              'amala',
  'Smooth yam flour swallow with a rich dark colour. Best paired with ewedu, gbegiri, or banga soup.',
  'Yam flour swallow', 900.00, TRUE, FALSE, ARRAY['swallow','amala','yam']
FROM public.categories WHERE slug = 'swallows';

-- Drinks
INSERT INTO public.products (category_id, name, slug, description, short_description, base_price, is_active, is_featured, tags)
SELECT id, 'Zobo Drink',         'zobo-drink',
  'Chilled hibiscus flower drink infused with ginger, cloves, and pineapple. Refreshing and natural.',
  'Chilled hibiscus ginger drink', 1200.00, TRUE, FALSE, ARRAY['drink','zobo','natural']
FROM public.categories WHERE slug = 'drinks';

INSERT INTO public.products (category_id, name, slug, description, short_description, base_price, is_active, is_featured, tags)
SELECT id, 'Kunu',               'kunu',
  'Creamy millet drink spiced with ginger, cloves, and sweet potato. A northern Nigerian classic.',
  'Spiced millet drink', 1000.00, TRUE, FALSE, ARRAY['drink','kunu','millet']
FROM public.categories WHERE slug = 'drinks';

-- ── PRODUCT SKUs ─────────────────────────────────────────────
-- Jollof Rice
INSERT INTO public.product_skus (product_id, size, sku_code, price, stock_quantity)
SELECT id, 'small',  'BBF-JOLLOF-SM',   3500.00, 50 FROM public.products WHERE slug = 'jollof-rice';
INSERT INTO public.product_skus (product_id, size, sku_code, price, stock_quantity)
SELECT id, 'medium', 'BBF-JOLLOF-MD',   5500.00, 50 FROM public.products WHERE slug = 'jollof-rice';
INSERT INTO public.product_skus (product_id, size, sku_code, price, stock_quantity)
SELECT id, 'large',  'BBF-JOLLOF-LG',   8500.00, 30 FROM public.products WHERE slug = 'jollof-rice';
INSERT INTO public.product_skus (product_id, size, sku_code, price, stock_quantity)
SELECT id, 'family', 'BBF-JOLLOF-FAM', 15000.00, 20 FROM public.products WHERE slug = 'jollof-rice';

-- Fried Rice
INSERT INTO public.product_skus (product_id, size, sku_code, price, stock_quantity)
SELECT id, 'small',  'BBF-FRIED-SM',  3200.00, 50 FROM public.products WHERE slug = 'fried-rice';
INSERT INTO public.product_skus (product_id, size, sku_code, price, stock_quantity)
SELECT id, 'medium', 'BBF-FRIED-MD',  5000.00, 50 FROM public.products WHERE slug = 'fried-rice';
INSERT INTO public.product_skus (product_id, size, sku_code, price, stock_quantity)
SELECT id, 'large',  'BBF-FRIED-LG',  8000.00, 30 FROM public.products WHERE slug = 'fried-rice';

-- Coconut Rice
INSERT INTO public.product_skus (product_id, size, sku_code, price, stock_quantity)
SELECT id, 'small',  'BBF-COCRICE-SM',  3800.00, 40 FROM public.products WHERE slug = 'coconut-rice';
INSERT INTO public.product_skus (product_id, size, sku_code, price, stock_quantity)
SELECT id, 'medium', 'BBF-COCRICE-MD',  6000.00, 40 FROM public.products WHERE slug = 'coconut-rice';

-- Egusi Soup
INSERT INTO public.product_skus (product_id, size, sku_code, price, stock_quantity)
SELECT id, 'small',  'BBF-EGUSI-SM',   4500.00, 30 FROM public.products WHERE slug = 'egusi-soup';
INSERT INTO public.product_skus (product_id, size, sku_code, price, stock_quantity)
SELECT id, 'medium', 'BBF-EGUSI-MD',   7000.00, 30 FROM public.products WHERE slug = 'egusi-soup';
INSERT INTO public.product_skus (product_id, size, sku_code, price, stock_quantity)
SELECT id, 'large',  'BBF-EGUSI-LG',  12000.00, 15 FROM public.products WHERE slug = 'egusi-soup';

-- Afang Soup
INSERT INTO public.product_skus (product_id, size, sku_code, price, stock_quantity)
SELECT id, 'small',  'BBF-AFANG-SM',  5000.00, 20 FROM public.products WHERE slug = 'afang-soup';
INSERT INTO public.product_skus (product_id, size, sku_code, price, stock_quantity)
SELECT id, 'medium', 'BBF-AFANG-MD',  8500.00, 20 FROM public.products WHERE slug = 'afang-soup';

-- Banga Soup
INSERT INTO public.product_skus (product_id, size, sku_code, price, stock_quantity)
SELECT id, 'small',  'BBF-BANGA-SM',  4800.00, 20 FROM public.products WHERE slug = 'banga-soup';
INSERT INTO public.product_skus (product_id, size, sku_code, price, stock_quantity)
SELECT id, 'medium', 'BBF-BANGA-MD',  8000.00, 20 FROM public.products WHERE slug = 'banga-soup';

-- Peppered Chicken
INSERT INTO public.product_skus (product_id, size, sku_code, price, stock_quantity)
SELECT id, 'small',  'BBF-PCHICK-SM',   4200.00, 40 FROM public.products WHERE slug = 'peppered-chicken';
INSERT INTO public.product_skus (product_id, size, sku_code, price, stock_quantity)
SELECT id, 'medium', 'BBF-PCHICK-MD',   7500.00, 40 FROM public.products WHERE slug = 'peppered-chicken';
INSERT INTO public.product_skus (product_id, size, sku_code, price, stock_quantity)
SELECT id, 'large',  'BBF-PCHICK-LG',  14000.00, 20 FROM public.products WHERE slug = 'peppered-chicken';

-- Grilled Fish
INSERT INTO public.product_skus (product_id, size, sku_code, price, stock_quantity)
SELECT id, 'medium', 'BBF-GFISH-MD',  5500.00, 25 FROM public.products WHERE slug = 'grilled-fish';
INSERT INTO public.product_skus (product_id, size, sku_code, price, stock_quantity)
SELECT id, 'large',  'BBF-GFISH-LG',  9000.00, 15 FROM public.products WHERE slug = 'grilled-fish';

-- Suya
INSERT INTO public.product_skus (product_id, size, sku_code, price, stock_quantity)
SELECT id, 'small',  'BBF-SUYA-SM',  2500.00, 60 FROM public.products WHERE slug = 'suya';
INSERT INTO public.product_skus (product_id, size, sku_code, price, stock_quantity)
SELECT id, 'medium', 'BBF-SUYA-MD',  4500.00, 60 FROM public.products WHERE slug = 'suya';
INSERT INTO public.product_skus (product_id, size, sku_code, price, stock_quantity)
SELECT id, 'large',  'BBF-SUYA-LG',  8000.00, 30 FROM public.products WHERE slug = 'suya';

-- Small Chops Platter
INSERT INTO public.product_skus (product_id, size, sku_code, price, stock_quantity)
SELECT id, 'small',  'BBF-SCHOPS-SM',   8500.00, 20 FROM public.products WHERE slug = 'small-chops-platter';
INSERT INTO public.product_skus (product_id, size, sku_code, price, stock_quantity)
SELECT id, 'medium', 'BBF-SCHOPS-MD',  15000.00, 15 FROM public.products WHERE slug = 'small-chops-platter';
INSERT INTO public.product_skus (product_id, size, sku_code, price, stock_quantity)
SELECT id, 'large',  'BBF-SCHOPS-LG',  25000.00, 10 FROM public.products WHERE slug = 'small-chops-platter';

-- Puff Puff
INSERT INTO public.product_skus (product_id, size, sku_code, price, stock_quantity)
SELECT id, 'small',  'BBF-PUFF-SM',  1500.00, 100 FROM public.products WHERE slug = 'puff-puff';
INSERT INTO public.product_skus (product_id, size, sku_code, price, stock_quantity)
SELECT id, 'medium', 'BBF-PUFF-MD',  2500.00,  80 FROM public.products WHERE slug = 'puff-puff';

-- Eba
INSERT INTO public.product_skus (product_id, size, sku_code, price, stock_quantity)
SELECT id, 'small',  'BBF-EBA-SM',    800.00, 100 FROM public.products WHERE slug = 'eba';
INSERT INTO public.product_skus (product_id, size, sku_code, price, stock_quantity)
SELECT id, 'medium', 'BBF-EBA-MD',   1400.00, 100 FROM public.products WHERE slug = 'eba';

-- Amala
INSERT INTO public.product_skus (product_id, size, sku_code, price, stock_quantity)
SELECT id, 'small',  'BBF-AMALA-SM',   900.00, 100 FROM public.products WHERE slug = 'amala';
INSERT INTO public.product_skus (product_id, size, sku_code, price, stock_quantity)
SELECT id, 'medium', 'BBF-AMALA-MD',  1600.00, 100 FROM public.products WHERE slug = 'amala';

-- Zobo
INSERT INTO public.product_skus (product_id, size, sku_code, price, stock_quantity)
SELECT id, 'small',  'BBF-ZOBO-SM',  1200.00, 80 FROM public.products WHERE slug = 'zobo-drink';
INSERT INTO public.product_skus (product_id, size, sku_code, price, stock_quantity)
SELECT id, 'large',  'BBF-ZOBO-LG',  2000.00, 50 FROM public.products WHERE slug = 'zobo-drink';

-- Kunu
INSERT INTO public.product_skus (product_id, size, sku_code, price, stock_quantity)
SELECT id, 'small',  'BBF-KUNU-SM',  1000.00, 80 FROM public.products WHERE slug = 'kunu';
INSERT INTO public.product_skus (product_id, size, sku_code, price, stock_quantity)
SELECT id, 'large',  'BBF-KUNU-LG',  1800.00, 50 FROM public.products WHERE slug = 'kunu';

-- ── MODIFIER GROUPS (Jollof Rice) ────────────────────────────
INSERT INTO public.modifier_groups (product_id, name, modifier_type, is_required, min_select, max_select, sort_order)
SELECT id, 'Choose Protein', 'add_on', TRUE,  1, 1, 1 FROM public.products WHERE slug = 'jollof-rice';
INSERT INTO public.modifier_groups (product_id, name, modifier_type, is_required, min_select, max_select, sort_order)
SELECT id, 'Extras',         'add_on', FALSE, 0, 3, 2 FROM public.products WHERE slug = 'jollof-rice';

INSERT INTO public.modifiers (group_id, name, price_delta, sort_order)
SELECT mg.id, 'Chicken',     500.00, 1
FROM public.modifier_groups mg
JOIN public.products p ON mg.product_id = p.id
WHERE p.slug = 'jollof-rice' AND mg.name = 'Choose Protein';

INSERT INTO public.modifiers (group_id, name, price_delta, sort_order)
SELECT mg.id, 'Beef',        500.00, 2
FROM public.modifier_groups mg
JOIN public.products p ON mg.product_id = p.id
WHERE p.slug = 'jollof-rice' AND mg.name = 'Choose Protein';

INSERT INTO public.modifiers (group_id, name, price_delta, sort_order)
SELECT mg.id, 'Fish',        800.00, 3
FROM public.modifier_groups mg
JOIN public.products p ON mg.product_id = p.id
WHERE p.slug = 'jollof-rice' AND mg.name = 'Choose Protein';

INSERT INTO public.modifiers (group_id, name, price_delta, sort_order)
SELECT mg.id, 'Plantain',    300.00, 1
FROM public.modifier_groups mg
JOIN public.products p ON mg.product_id = p.id
WHERE p.slug = 'jollof-rice' AND mg.name = 'Extras';

INSERT INTO public.modifiers (group_id, name, price_delta, sort_order)
SELECT mg.id, 'Extra Sauce', 200.00, 2
FROM public.modifier_groups mg
JOIN public.products p ON mg.product_id = p.id
WHERE p.slug = 'jollof-rice' AND mg.name = 'Extras';

INSERT INTO public.modifiers (group_id, name, price_delta, sort_order)
SELECT mg.id, 'Coleslaw',    250.00, 3
FROM public.modifier_groups mg
JOIN public.products p ON mg.product_id = p.id
WHERE p.slug = 'jollof-rice' AND mg.name = 'Extras';

-- ── DELIVERY ZONES (Lagos) ───────────────────────────────────
INSERT INTO public.delivery_zones (name, center_latitude, center_longitude, radius_km, base_fee, fee_per_km, min_order_amount) VALUES
  ('Victoria Island & Surroundings', 6.4281, 3.4219, 5.00,  1000.00, 200.00, 3000.00),
  ('Lekki Phase 1 & Ikate',          6.4474, 3.4553, 8.00,  1200.00, 250.00, 3000.00),
  ('Ikoyi',                          6.4550, 3.4367, 4.00,   800.00, 150.00, 2500.00);

-- ── MEAL DEAL ────────────────────────────────────────────────
INSERT INTO public.meal_deals (name, description, price_delta)
VALUES ('Make it a Combo', 'Add a chilled drink + puff puff to any main for a bundled deal.', 1500.00);
