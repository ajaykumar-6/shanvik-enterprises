import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { productAPI, categoryAPI } from "@/services/api";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { ProductCard, type ProductRow } from "@/components/site/ProductCard";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";

export const Route = createFileRoute("/products")({
  head: () => ({
    meta: [
      { title: "Products — Shanvik Enterprises" },
      { name: "description", content: "Browse all agricultural machinery and farming equipment available at Shanvik Enterprises." },
      { property: "og:title", content: "Products — Shanvik Enterprises" },
      { property: "og:description", content: "Rotary tillers, cultivators, sprayers, sprinklers, pumps and more." },
    ],
  }),
  component: ProductsPage,
});

function ProductsPage() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("");
  const [brand, setBrand] = useState<string>("");
  const [onlyOffers, setOnlyOffers] = useState(false);
  const [onlyStock, setOnlyStock] = useState(false);
  const [maxPrice, setMaxPrice] = useState<string>("");

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => await categoryAPI.getCategories(),
  });
  const { data: products = [] } = useQuery({
    queryKey: ["products", "all"],
    queryFn: async () => await productAPI.getProducts(),
  });

  const brands = useMemo(() => Array.from(new Set((products as ProductRow[]).map(p => p.brand).filter(Boolean))) as string[], [products]);

  const filtered = useMemo(() => {
    const ql = q.trim().toLowerCase();
    const max = Number(maxPrice) || Infinity;
    return (products as ProductRow[]).filter(p => {
      if (cat && p.category_id !== cat) return false;
      if (brand && p.brand !== brand) return false;
      if (onlyOffers && !p.offer_enabled) return false;
      if (onlyStock && !p.in_stock) return false;
      const price = Number(p.offer_enabled && p.offer_price != null ? p.offer_price : p.mrp);
      if (price > max) return false;
      if (ql && !`${p.name} ${p.brand ?? ""} ${p.description ?? ""}`.toLowerCase().includes(ql)) return false;
      return true;
    });
  }, [products, q, cat, brand, onlyOffers, onlyStock, maxPrice]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-black tracking-tight sm:text-4xl">All Products</h1>
        <p className="mt-1 text-muted-foreground">Browse our full catalogue of agricultural machinery and accessories.</p>

        <div className="mt-6 grid gap-6 md:grid-cols-[280px_1fr]">
          <aside className="space-y-4 rounded-2xl border bg-card p-4 shadow-soft h-fit sticky top-20">
            <div>
              <label className="text-xs font-semibold uppercase text-muted-foreground">Search</label>
              <div className="relative mt-1">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <input className="w-full rounded-lg border px-8 py-2 text-sm" placeholder="Search products…" value={q} onChange={e => setQ(e.target.value)} />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold uppercase text-muted-foreground">Category</label>
              <select className="mt-1 w-full rounded-lg border px-2 py-2 text-sm" value={cat} onChange={e => setCat(e.target.value)}>
                <option value="">All categories</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold uppercase text-muted-foreground">Brand</label>
              <select className="mt-1 w-full rounded-lg border px-2 py-2 text-sm" value={brand} onChange={e => setBrand(e.target.value)}>
                <option value="">All brands</option>
                {brands.map(b => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold uppercase text-muted-foreground">Max price (₹)</label>
              <input type="number" className="mt-1 w-full rounded-lg border px-2 py-2 text-sm" placeholder="e.g. 50000" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} />
            </div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={onlyOffers} onChange={e => setOnlyOffers(e.target.checked)} /> Only offers</label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={onlyStock} onChange={e => setOnlyStock(e.target.checked)} /> In stock only</label>
          </aside>

          <section>
            <div className="mb-3 text-sm text-muted-foreground">{filtered.length} product{filtered.length === 1 ? "" : "s"}</div>
            {filtered.length === 0 ? (
              <div className="rounded-2xl border border-dashed p-10 text-center text-sm text-muted-foreground">No products match your filters.</div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map(p => <ProductCard key={p.id} p={p} />)}
              </div>
            )}
          </section>
        </div>
      </div>
      <Footer />
    </div>
  );
}
