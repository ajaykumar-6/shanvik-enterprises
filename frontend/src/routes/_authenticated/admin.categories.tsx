import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { categoryAPI } from "@/services/api";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useState } from "react";
import { Trash2, Upload } from "lucide-react";
import { bucketUpload } from "@/lib/storage";
import { SmartImage } from "@/components/site/SmartImage";

export const Route = createFileRoute("/_authenticated/admin/categories")({
  component: CategoriesAdmin,
});

function CategoriesAdmin() {
  const qc = useQueryClient();
  const { data: cats = [] } = useQuery({
    queryKey: ["admin", "categories"],
    queryFn: async () => await categoryAPI.getCategories(),
  });
  const [form, setForm] = useState({ name: "", slug: "", image_url: "" as string | null });
  const [uploading, setUploading] = useState(false);
  const upload = bucketUpload("category-images");

  const add = useMutation({
    mutationFn: async () => {
      await categoryAPI.createCategory({
        name: form.name,
        slug: form.slug || form.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
        image_url: form.image_url || null,
      });
    },
    onSuccess: () => { toast.success("Added"); setForm({ name: "", slug: "", image_url: "" }); qc.invalidateQueries({ queryKey: ["admin", "categories"] }); qc.invalidateQueries({ queryKey: ["categories"] }); },
    onError: (e: any) => toast.error(e.response?.data?.message || e.message),
  });

  const update = useMutation({
    mutationFn: async (c: any) => {
      await categoryAPI.updateCategory(c.id, { name: c.name, image_url: c.image_url });
    },
    onSuccess: () => { toast.success("Saved"); qc.invalidateQueries({ queryKey: ["admin", "categories"] }); qc.invalidateQueries({ queryKey: ["categories"] }); },
    onError: (e: any) => toast.error(e.response?.data?.message || e.message),
  });

  const del = useMutation({
    mutationFn: async (id: string) => {
      await categoryAPI.deleteCategory(id);
    },
    onSuccess: () => { toast.success("Deleted"); qc.invalidateQueries({ queryKey: ["admin", "categories"] }); qc.invalidateQueries({ queryKey: ["categories"] }); },
    onError: (e: any) => toast.error(e.response?.data?.message || e.message),
  });

  const onUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try { setForm({ ...form, image_url: await upload(file) }); }
    catch (e: any) { toast.error(e.message); } finally { setUploading(false); }
  };

  return (
    <div>
      <h1 className="text-2xl font-black">Categories</h1>
      <form onSubmit={(e) => { e.preventDefault(); add.mutate(); }} className="mt-4 grid gap-3 rounded-2xl border bg-white p-4 shadow-soft md:grid-cols-4">
        <input required placeholder="Name" className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
        <input placeholder="slug (auto)" className="input" value={form.slug} onChange={e => setForm({ ...form, slug: e.target.value })} />
        <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed px-3 text-sm text-muted-foreground hover:bg-muted">
          <Upload className="h-4 w-4" /> {form.image_url ? "Change image" : (uploading ? "Uploading…" : "Upload image")}
          <input type="file" accept="image/*" className="hidden" onChange={e => onUpload(e.target.files?.[0])} />
        </label>
        <Button type="submit" disabled={add.isPending} className="rounded-full bg-brand-green hover:opacity-90">Add</Button>
      </form>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cats.map((c: any) => (
          <div key={c.id} className="rounded-2xl border bg-white p-4 shadow-soft">
            <div className="flex gap-3">
              <div className="h-16 w-16 overflow-hidden rounded-lg bg-muted"><SmartImage src={c.image_url} alt={c.name} className="h-full w-full object-cover" /></div>
              <div className="flex-1">
                <input defaultValue={c.name} onBlur={e => { if (e.target.value !== c.name) update.mutate({ ...c, name: e.target.value }); }} className="w-full rounded-lg border px-2 py-1 text-sm font-semibold" />
                <div className="text-xs text-muted-foreground">/{c.slug}</div>
                <label className="mt-1 inline-flex cursor-pointer items-center gap-1 text-xs text-brand-green">
                  <Upload className="h-3 w-3" /> replace image
                  <input type="file" accept="image/*" className="hidden" onChange={async e => {
                    const f = e.target.files?.[0]; if (!f) return;
                    const p = await upload(f); update.mutate({ ...c, image_url: p });
                  }} />
                </label>
              </div>
              <button onClick={() => { if (confirm(`Delete ${c.name}?`)) del.mutate(c.id); }}><Trash2 className="h-4 w-4 text-red-500" /></button>
            </div>
          </div>
        ))}
      </div>
      <style>{`.input{width:100%;border:1px solid var(--color-border);border-radius:0.5rem;padding:0.5rem 0.75rem;font-size:0.875rem;background:white}`}</style>
    </div>
  );
}
