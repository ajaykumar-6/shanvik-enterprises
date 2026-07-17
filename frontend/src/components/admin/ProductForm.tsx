import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { productAPI } from "@/services/api";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { bucketUpload } from "@/lib/storage";
import { SmartImage } from "@/components/site/SmartImage";
import { X, Upload } from "lucide-react";

type P = {
  id?: string; name: string; brand: string | null; category_id: string | null;
  description: string | null; mrp: number; offer_price: number | null;
  offer_enabled: boolean; in_stock: boolean; featured: boolean; images: string[];
};

export function ProductForm({
  product,
  categories,
  onSaved,
}: {
  product?: P;
  categories: { id: string; name: string }[];
  onSaved: () => void;
}) {
  const qc = useQueryClient();
  const [form, setForm] = useState<P>(
    product ?? {
      name: "", brand: "", category_id: categories[0]?.id ?? null,
      description: "", mrp: 0, offer_price: null,
      offer_enabled: false, in_stock: true, featured: false, images: [],
    }
  );
  const [uploading, setUploading] = useState(false);

  const save = useMutation({
    mutationFn: async () => {
      const payload = {
        name: form.name, brand: form.brand || null, category_id: form.category_id,
        description: form.description || null, mrp: Number(form.mrp) || 0,
        offer_price: form.offer_enabled && form.offer_price != null ? Number(form.offer_price) : null,
        offer_enabled: form.offer_enabled, in_stock: form.in_stock, featured: form.featured,
        images: form.images,
      };
      if (product?.id) {
        await productAPI.updateProduct(product.id, payload);
      } else {
        await productAPI.createProduct(payload);
      }
    },
    onSuccess: () => {
      toast.success("Saved");
      qc.invalidateQueries({ queryKey: ["admin", "products"] });
      qc.invalidateQueries({ queryKey: ["products"] });
      onSaved();
    },
    onError: (e: any) => toast.error(e.response?.data?.message || e.message),
  });

  const upload = bucketUpload("product-images");
  const onFiles = async (files: FileList | null) => {
    if (!files) return;
    setUploading(true);
    try {
      const paths: string[] = [];
      for (const f of Array.from(files)) paths.push(await upload(f));
      setForm({ ...form, images: [...form.images, ...paths] });
    } catch (e: any) { toast.error(e.message); }
    finally { setUploading(false); }
  };
  const removeImage = (i: number) => setForm({ ...form, images: form.images.filter((_, j) => j !== i) });

  return (
    <form onSubmit={(e) => { e.preventDefault(); save.mutate(); }} className="mt-4 grid gap-4 rounded-2xl border bg-white p-6 shadow-soft md:grid-cols-2">
      <div className="md:col-span-2">
        <label className="text-xs font-semibold uppercase text-muted-foreground">Product images</label>
        <div className="mt-2 flex flex-wrap gap-3">
          {form.images.map((im, i) => (
            <div key={i} className="relative h-24 w-24 overflow-hidden rounded-lg border">
              <SmartImage src={im} alt="" className="h-full w-full object-cover" />
              <button type="button" onClick={() => removeImage(i)} className="absolute right-1 top-1 rounded-full bg-white/90 p-1 shadow"><X className="h-3 w-3" /></button>
            </div>
          ))}
          <label className="grid h-24 w-24 cursor-pointer place-items-center rounded-lg border border-dashed text-xs text-muted-foreground hover:bg-muted">
            <div className="text-center">
              <Upload className="mx-auto h-5 w-5" />
              {uploading ? "Uploading…" : "Upload"}
            </div>
            <input type="file" multiple accept="image/*" className="hidden" onChange={e => onFiles(e.target.files)} />
          </label>
        </div>
      </div>
      <Field label="Name" required><input required className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></Field>
      <Field label="Brand"><input className="input" value={form.brand ?? ""} onChange={e => setForm({ ...form, brand: e.target.value })} /></Field>
      <Field label="Category">
        <select className="input" value={form.category_id ?? ""} onChange={e => setForm({ ...form, category_id: e.target.value || null })}>
          <option value="">— none —</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </Field>
      <Field label="MRP (₹)"><input type="number" step="0.01" className="input" value={form.mrp} onChange={e => setForm({ ...form, mrp: Number(e.target.value) })} /></Field>
      <Field label="Offer price (₹)"><input type="number" step="0.01" className="input" value={form.offer_price ?? ""} onChange={e => setForm({ ...form, offer_price: e.target.value === "" ? null : Number(e.target.value) })} /></Field>
      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.offer_enabled} onChange={e => setForm({ ...form, offer_enabled: e.target.checked })} /> Offer enabled</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.in_stock} onChange={e => setForm({ ...form, in_stock: e.target.checked })} /> In stock</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.featured} onChange={e => setForm({ ...form, featured: e.target.checked })} /> Featured</label>
      </div>
      <Field className="md:col-span-2" label="Description"><textarea rows={4} className="input" value={form.description ?? ""} onChange={e => setForm({ ...form, description: e.target.value })} /></Field>
      <div className="md:col-span-2 flex justify-end">
        <Button type="submit" disabled={save.isPending} className="rounded-full bg-brand-green hover:opacity-90">{save.isPending ? "Saving…" : "Save product"}</Button>
      </div>
      <style>{`.input{width:100%;border:1px solid var(--color-border);border-radius:0.5rem;padding:0.5rem 0.75rem;font-size:0.875rem;background:white}`}</style>
    </form>
  );
}

function Field({ label, children, className, required }: { label: string; children: React.ReactNode; className?: string; required?: boolean }) {
  return (
    <div className={className}>
      <label className="text-xs font-semibold uppercase text-muted-foreground">{label}{required && " *"}</label>
      <div className="mt-1">{children}</div>
    </div>
  );
}
