import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/format";
import { SmartImage } from "./SmartImage";
import { MessageCircle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { settingsAPI } from "@/services/api";

export type ProductRow = {
  id: string;
  name: string;
  brand: string | null;
  description: string | null;
  mrp: number;
  offer_price: number | null;
  offer_enabled: boolean;
  in_stock: boolean;
  featured: boolean;
  images: string[];
  category_id: string | null;
};

export function ProductCard({ p }: { p: ProductRow }) {
  const { data: s } = useQuery({
    queryKey: ["site_settings"],
    queryFn: async () => await settingsAPI.getSettings(),
  });
  const showOffer = p.offer_enabled && p.offer_price != null && Number(p.offer_price) < Number(p.mrp);
  const discount = showOffer ? Math.round(((Number(p.mrp) - Number(p.offer_price)) / Number(p.mrp)) * 100) : 0;
  const wa = (s?.whatsapp || s?.phone || "").replace(/[^\d]/g, "");
  const waHref = wa
    ? `https://wa.me/${wa}?text=${encodeURIComponent(`Hi, I'd like to enquire about ${p.name}${p.brand ? ` (${p.brand})` : ""}.`)}`
    : "#contact";

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border bg-card shadow-soft transition hover:shadow-card">
      <div className="relative aspect-[4/3] bg-muted">
        <SmartImage src={p.images?.[0]} alt={p.name} className="h-full w-full object-cover" />
        {showOffer && (
          <span className="absolute left-3 top-3 rounded-full bg-brand-green px-2.5 py-1 text-xs font-bold text-white shadow">
            {discount}% OFF
          </span>
        )}
        <span className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold ${p.in_stock ? "bg-brand-green-soft text-brand-green" : "bg-muted text-muted-foreground"}`}>
          {p.in_stock ? "In Stock" : "Out of Stock"}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="truncate font-semibold">{p.name}</div>
            {p.brand && <div className="text-xs text-muted-foreground">Brand: {p.brand}</div>}
          </div>
        </div>
        {p.description && <p className="line-clamp-2 text-sm text-muted-foreground">{p.description}</p>}
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div>
            {showOffer ? (
              <>
                <div className="text-xs text-muted-foreground line-through">MRP {formatINR(p.mrp)}</div>
                <div className="text-lg font-bold text-brand-green">{formatINR(p.offer_price!)}</div>
              </>
            ) : (
              <div className="text-lg font-bold">{formatINR(p.mrp)}</div>
            )}
          </div>
          <Button asChild size="sm" className="rounded-full bg-brand-green hover:opacity-90">
            <a href={waHref} target="_blank" rel="noreferrer">
              <MessageCircle className="mr-1 h-4 w-4" /> Enquire
            </a>
          </Button>
        </div>
        {p.featured && <Badge variant="secondary" className="w-fit">Featured</Badge>}
      </div>
    </div>
  );
}
