## Shanvik Enterprises — Agricultural Dealership Rebuild

Complete redesign of the site as a farm-machinery dealership catalogue, plus a secure single-admin backend to manage products, categories, offers, and contact info without touching code.

### Public site (fresh design, light green/white theme)

- **Hero**: "Quality Agricultural Machinery & Farming Equipment" + subheading + Browse Products / Contact Us buttons. New hero image of tractor / rotary tiller in fields (generated). Remove all industrial/factory imagery.
- **Product Categories** grid: Rotary Tillers, Cultivators, Balers, Grass Cutters, Brush Cutters, Power Weeders, Seeders, Battery/Manual/Power Sprayers, Pesticides, Fertilizers, Sprinklers, Irrigation Pipes, Water Pumps, Accessories. Each card links into product listing filtered by category.
- **Products catalogue**: search bar + filters (Category, Brand, Price range, Offers only, In-stock only). Product card shows image, name, brand, short desc, MRP (strikethrough), Offer Price, offer badge, availability chip, "Enquire Now" (opens WhatsApp / inquiry modal).
- **Latest Offers** section: highlighted offer cards (10% OFF, Festival, Free Delivery, Free Installation, plus admin-created ones).
- **Why Choose Us** (6 points), **About Us** (dealership copy), **Contact** section (phone, WhatsApp, email, address, hours, embedded map, Instagram/Facebook/YouTube), inquiry form.
- Delete all previous industrial images (boiler, pipe, rotor, etc.) and generate 3–4 agriculture hero/category images. Product images come from admin uploads.

### Admin panel (protected)

- **Auth**: Enable Lovable Cloud. Single admin identified by a `user_roles` row (`admin`). Sign-in at `/admin/login` (email + password). No public signup. Admin account is provisioned by the shop owner running signup once, then owner promotes via SQL, OR we create it after first Cloud login. We'll show clear on-screen instructions after enabling Cloud.
- **Layout**: `/admin` gated under `_authenticated` + `has_role('admin')` check. Sidebar: Dashboard, Products, Categories, Offers, Contact Info.
- **Dashboard**: totals (products, active offers, categories).
- **Products CRUD**: name, brand, category, description, MRP, offer price, offer enabled, stock status, featured flag, multiple images (Supabase Storage bucket `product-images`, public read).
- **Categories CRUD**: name, slug, image.
- **Offers CRUD**: title, description, percentage, expiry date, featured.
- **Contact Info**: single-row `site_settings` table with phone, whatsapp, email, address, hours, socials, map embed URL.

### Data model (Supabase / Lovable Cloud)

Tables in `public` (all with proper GRANTs + RLS):
- `categories` (id, name, slug unique, image_url, created_at) — public SELECT; admin write.
- `products` (id, name, brand, category_id fk, description, mrp numeric, offer_price numeric, offer_enabled bool, in_stock bool, featured bool, images text[], created_at) — public SELECT; admin write.
- `offers` (id, title, description, percentage int, expiry date, featured bool, created_at) — public SELECT; admin write.
- `site_settings` (id=1 singleton, phone, whatsapp, email, address, hours, instagram, facebook, youtube, map_embed_url) — public SELECT; admin update.
- `user_roles` (id, user_id fk auth.users, role app_role enum) with `has_role()` security-definer function per Lovable rules.

Storage: `product-images` bucket, public. `category-images` bucket, public.

### Tech notes

- TanStack Start routes: `/`, `/products`, `/category/$slug`, `/admin/login`, `/_authenticated/admin`, `/_authenticated/admin/products`, `/products/new`, `/products/$id/edit`, `/categories`, `/offers`, `/settings`.
- Public reads use the server publishable client via server functions (SSR-safe) or direct browser Supabase client with anon SELECT policies.
- Admin writes via `requireSupabaseAuth` server fns that verify `has_role(userId,'admin')`.
- All UI uses existing shadcn components; semantic tokens in `src/styles.css` (already light green/blue/white — keep).

### Out of scope

- Payments / cart (explicitly none — inquiry-only).
- Multi-admin, RBAC beyond single admin role.

### Delivery order

1. Enable Lovable Cloud.
2. Migration: enums, tables, RLS, GRANTs, `has_role`, storage buckets, seed categories + a few sample products.
3. Public site redesign + new hero image.
4. Admin auth + gated layout + CRUD screens.
5. Wire public catalogue to live data (with search/filters).

Confirm to proceed and I'll build it end-to-end.