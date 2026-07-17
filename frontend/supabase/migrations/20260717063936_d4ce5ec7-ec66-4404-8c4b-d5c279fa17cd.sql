
-- Roles
CREATE TYPE public.app_role AS ENUM ('admin');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users read own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, app_role) TO authenticated, anon;

-- Categories
CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  image_url text,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.categories TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.categories TO authenticated;
GRANT ALL ON public.categories TO service_role;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "categories public read" ON public.categories FOR SELECT USING (true);
CREATE POLICY "categories admin write" ON public.categories FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Products
CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  brand text,
  category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  description text,
  mrp numeric(12,2) NOT NULL DEFAULT 0,
  offer_price numeric(12,2),
  offer_enabled boolean NOT NULL DEFAULT false,
  in_stock boolean NOT NULL DEFAULT true,
  featured boolean NOT NULL DEFAULT false,
  images text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.products TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.products TO authenticated;
GRANT ALL ON public.products TO service_role;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "products public read" ON public.products FOR SELECT USING (true);
CREATE POLICY "products admin write" ON public.products FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Offers
CREATE TABLE public.offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  percentage int,
  expiry date,
  featured boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.offers TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.offers TO authenticated;
GRANT ALL ON public.offers TO service_role;
ALTER TABLE public.offers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "offers public read" ON public.offers FOR SELECT USING (true);
CREATE POLICY "offers admin write" ON public.offers FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Site settings
CREATE TABLE public.site_settings (
  id int PRIMARY KEY DEFAULT 1,
  phone text,
  whatsapp text,
  email text,
  address text,
  hours text,
  instagram text,
  facebook text,
  youtube text,
  map_embed_url text,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT singleton CHECK (id = 1)
);
GRANT SELECT ON public.site_settings TO anon, authenticated;
GRANT INSERT, UPDATE ON public.site_settings TO authenticated;
GRANT ALL ON public.site_settings TO service_role;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "settings public read" ON public.site_settings FOR SELECT USING (true);
CREATE POLICY "settings admin write" ON public.site_settings FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Seed categories
INSERT INTO public.categories (name, slug, sort_order) VALUES
  ('Rotary Tillers', 'rotary-tillers', 1),
  ('Cultivators', 'cultivators', 2),
  ('Balers', 'balers', 3),
  ('Grass Cutters', 'grass-cutters', 4),
  ('Brush Cutters', 'brush-cutters', 5),
  ('Power Weeders', 'power-weeders', 6),
  ('Seeders', 'seeders', 7),
  ('Battery Sprayers', 'battery-sprayers', 8),
  ('Manual Sprayers', 'manual-sprayers', 9),
  ('Power Sprayers', 'power-sprayers', 10),
  ('Pesticides', 'pesticides', 11),
  ('Fertilizers', 'fertilizers', 12),
  ('Sprinklers', 'sprinklers', 13),
  ('Irrigation Pipes', 'irrigation-pipes', 14),
  ('Water Pumps', 'water-pumps', 15),
  ('Agricultural Accessories', 'accessories', 16);

INSERT INTO public.site_settings (id, phone, whatsapp, email, address, hours, instagram, facebook, youtube, map_embed_url) VALUES
  (1, '+91 90000 00000', '+91 90000 00000', 'contact@shanvikenterprises.in', 'Shop No. 1, Main Road, Your City, India', 'Mon–Sat, 9:00 AM – 8:00 PM', 'https://instagram.com/', 'https://facebook.com/', 'https://youtube.com/', 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3888.0!2d77.5946!3d12.9716!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2sYour+Shop!5e0!3m2!1sen!2sin!4v1700000000000');

INSERT INTO public.offers (title, description, percentage, featured) VALUES
  ('Festival Offer', 'Special discounts on all rotary tillers and cultivators.', 10, true),
  ('Free Delivery', 'Free delivery within city limits on orders above ₹25,000.', NULL, true),
  ('Free Installation', 'Complimentary installation on power sprayers and pumps.', NULL, true),
  ('10% OFF Sprayers', '10% off on all battery sprayers this month.', 10, false);
