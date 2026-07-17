import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { productAPI, categoryAPI, offerAPI } from "@/services/api";
import { Package, Tags, Sparkles } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: Dashboard,
});

function Dashboard() {
  const { data: stats } = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: async () => {
      const [p, c, o] = await Promise.all([
        productAPI.getProducts(),
        categoryAPI.getCategories(),
        offerAPI.getOffers(),
      ]);
      return { products: p.length, categories: c.length, offers: o.length };
    },
  });
  const cards = [
    { label: "Total Products", value: stats?.products ?? "—", icon: Package, to: "/admin/products" },
    { label: "Categories", value: stats?.categories ?? "—", icon: Tags, to: "/admin/categories" },
    { label: "Active Offers", value: stats?.offers ?? "—", icon: Sparkles, to: "/admin/offers" },
  ];
  return (
    <div>
      <h1 className="text-2xl font-black">Dashboard</h1>
      <p className="text-sm text-muted-foreground">Manage your catalogue, offers and contact information.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {cards.map(c => (
          <Link key={c.label} to={c.to as any} className="rounded-2xl border bg-white p-5 shadow-soft hover:shadow-card">
            <div className="flex items-center justify-between">
              <div className="text-sm text-muted-foreground">{c.label}</div>
              <c.icon className="h-5 w-5 text-brand-green" />
            </div>
            <div className="mt-2 text-3xl font-black">{c.value}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
