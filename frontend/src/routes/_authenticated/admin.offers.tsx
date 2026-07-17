import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { offerAPI } from "@/services/api";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useState } from "react";
import { Trash2, Star } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/offers")({
  component: OffersAdmin,
});

function OffersAdmin() {
  const qc = useQueryClient();
  const { data: offers = [] } = useQuery({
    queryKey: ["admin", "offers"],
    queryFn: async () => await offerAPI.getOffers(),
  });
  const [form, setForm] = useState({ title: "", description: "", percentage: "" as string, expiry: "" as string, featured: false });

  const add = useMutation({
    mutationFn: async () => {
      await offerAPI.createOffer({
        title: form.title,
        description: form.description || null,
        percentage: form.percentage ? Number(form.percentage) : null,
        expiry: form.expiry || null,
        featured: form.featured,
      });
    },
    onSuccess: () => { toast.success("Added"); setForm({ title: "", description: "", percentage: "", expiry: "", featured: false }); qc.invalidateQueries({ queryKey: ["admin", "offers"] }); qc.invalidateQueries({ queryKey: ["offers"] }); },
    onError: (e: any) => toast.error(e.response?.data?.message || e.message),
  });
  const del = useMutation({
    mutationFn: async (id: string) => { await offerAPI.deleteOffer(id); },
    onSuccess: () => { toast.success("Deleted"); qc.invalidateQueries({ queryKey: ["admin", "offers"] }); qc.invalidateQueries({ queryKey: ["offers"] }); },
  });
  const toggle = useMutation({
    mutationFn: async (o: any) => { await offerAPI.updateOffer(o.id, { featured: !o.featured }); },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin", "offers"] }); qc.invalidateQueries({ queryKey: ["offers"] }); },
  });

  return (
    <div>
      <h1 className="text-2xl font-black">Offers</h1>
      <form onSubmit={(e) => { e.preventDefault(); add.mutate(); }} className="mt-4 grid gap-3 rounded-2xl border bg-white p-4 shadow-soft md:grid-cols-5">
        <input required placeholder="Title" className="input md:col-span-2" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
        <input placeholder="% (optional)" type="number" className="input" value={form.percentage} onChange={e => setForm({ ...form, percentage: e.target.value })} />
        <input type="date" className="input" value={form.expiry} onChange={e => setForm({ ...form, expiry: e.target.value })} />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.featured} onChange={e => setForm({ ...form, featured: e.target.checked })} /> Featured</label>
        <textarea placeholder="Description" className="input md:col-span-4" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
        <Button type="submit" className="rounded-full bg-brand-green hover:opacity-90">Add offer</Button>
      </form>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {offers.map((o: any) => (
          <div key={o.id} className="rounded-2xl border bg-white p-4 shadow-soft">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-sm font-semibold">{o.title}</div>
                {o.percentage != null && <div className="text-2xl font-black text-brand-green">{o.percentage}% OFF</div>}
                {o.description && <div className="mt-1 text-sm text-muted-foreground">{o.description}</div>}
                {o.expiry && <div className="mt-1 text-xs text-muted-foreground">Expires {new Date(o.expiry).toLocaleDateString("en-IN")}</div>}
              </div>
              <div className="flex flex-col gap-1">
                <button onClick={() => toggle.mutate(o)} title="Featured" className={o.featured ? "text-brand-green" : "text-muted-foreground"}><Star className="h-4 w-4" fill={o.featured ? "currentColor" : "none"} /></button>
                <button onClick={() => { if (confirm(`Delete ${o.title}?`)) del.mutate(o.id); }}><Trash2 className="h-4 w-4 text-red-500" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <style>{`.input{width:100%;border:1px solid var(--color-border);border-radius:0.5rem;padding:0.5rem 0.75rem;font-size:0.875rem;background:white}`}</style>
    </div>
  );
}
