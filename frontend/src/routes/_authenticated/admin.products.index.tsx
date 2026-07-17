import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { productAPI } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Plus, Edit3, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { formatINR } from "@/lib/format";
import { SmartImage } from "@/components/site/SmartImage";

export const Route = createFileRoute("/_authenticated/admin/products/")({
  component: ProductsAdmin,
});

function ProductsAdmin() {
  const qc = useQueryClient();
  const { data: products = [] } = useQuery({
    queryKey: ["admin", "products"],
    queryFn: async () => await productAPI.getProducts(),
  });
  const del = useMutation({
    mutationFn: async (id: string) => {
      await productAPI.deleteProduct(id);
    },
    onSuccess: () => { toast.success("Deleted"); qc.invalidateQueries({ queryKey: ["admin", "products"] }); qc.invalidateQueries({ queryKey: ["products"] }); },
    onError: (e: any) => toast.error(e.response?.data?.message || e.message),
  });

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black">Products</h1>
        <Button asChild className="rounded-full bg-brand-green hover:opacity-90">
          <Link {...({ to: "/admin/products/new" } as any)}><Plus className="mr-1 h-4 w-4" /> Add product</Link>
        </Button>
      </div>
      <div className="mt-6 overflow-hidden rounded-2xl border bg-white shadow-soft">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
            <tr>
              <th className="p-3">Image</th>
              <th className="p-3">Name</th>
              <th className="p-3">Brand</th>
              <th className="p-3">Category</th>
              <th className="p-3">MRP</th>
              <th className="p-3">Offer</th>
              <th className="p-3">Stock</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p: any) => (
              <tr key={p.id} className="border-t">
                <td className="p-3"><div className="h-12 w-12 overflow-hidden rounded-lg bg-muted"><SmartImage src={p.images?.[0]} alt={p.name} className="h-full w-full object-cover" /></div></td>
                <td className="p-3 font-medium">{p.name}{p.featured && <span className="ml-2 rounded bg-brand-green-soft px-1.5 py-0.5 text-[10px] font-bold text-brand-green">FEATURED</span>}</td>
                <td className="p-3">{p.brand ?? "—"}</td>
                <td className="p-3">{p.categories?.name ?? "—"}</td>
                <td className="p-3">{formatINR(p.mrp)}</td>
                <td className="p-3">{p.offer_enabled ? formatINR(p.offer_price) : "—"}</td>
                <td className="p-3">{p.in_stock ? <span className="text-brand-green">Yes</span> : <span className="text-muted-foreground">No</span>}</td>
                <td className="p-3 text-right">
                  <div className="flex justify-end gap-1">
                    <Button asChild size="sm" variant="ghost"><Link {...({ to: "/admin/products/$id", params: { id: p.id } } as any)}><Edit3 className="h-4 w-4" /></Link></Button>
                    <Button size="sm" variant="ghost" onClick={() => { if (confirm(`Delete ${p.name}?`)) del.mutate(p.id); }}><Trash2 className="h-4 w-4 text-red-500" /></Button>
                  </div>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr><td colSpan={8} className="p-10 text-center text-sm text-muted-foreground">No products yet. Click “Add product” to create your first one.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
