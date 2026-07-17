import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { settingsAPI } from "@/services/api";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/_authenticated/admin/settings")({
  component: SettingsAdmin,
});

type Field = { k: string; label: string; area?: boolean };
const fields: Field[] = [
  { k: "phone", label: "Phone" },
  { k: "whatsapp", label: "WhatsApp" },
  { k: "email", label: "Email" },
  { k: "address", label: "Address", area: true },
  { k: "hours", label: "Working hours" },
  { k: "instagram", label: "Instagram URL" },
  { k: "facebook", label: "Facebook URL" },
  { k: "youtube", label: "YouTube URL" },
  { k: "map_embed_url", label: "Google Map embed URL", area: true },
];

function SettingsAdmin() {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["site_settings"],
    queryFn: async () => await settingsAPI.getSettings(),
  });
  const [form, setForm] = useState<Record<string, string>>({});
  useEffect(() => { if (data) setForm(Object.fromEntries(fields.map(f => [f.k, (data as any)[f.k] ?? ""]))); }, [data]);

  const save = useMutation({
    mutationFn: async () => {
      const payload = { ...Object.fromEntries(fields.map(f => [f.k, form[f.k] || null])), updated_at: new Date().toISOString() };
      await settingsAPI.updateSettings(payload);
    },
    onSuccess: () => { toast.success("Saved"); qc.invalidateQueries({ queryKey: ["site_settings"] }); },
    onError: (e: any) => toast.error(e.response?.data?.message || e.message),
  });

  return (
    <div>
      <h1 className="text-2xl font-black">Contact Information</h1>
      <p className="text-sm text-muted-foreground">Shown across the website — footer, contact section and product enquiries.</p>
      <form onSubmit={(e) => { e.preventDefault(); save.mutate(); }} className="mt-4 grid gap-4 rounded-2xl border bg-white p-6 shadow-soft md:grid-cols-2">
        {fields.map(f => (
          <div key={f.k} className={f.area ? "md:col-span-2" : ""}>
            <label className="text-xs font-semibold uppercase text-muted-foreground">{f.label}</label>
            {f.area ? (
              <textarea rows={3} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm" value={form[f.k] ?? ""} onChange={e => setForm({ ...form, [f.k]: e.target.value })} />
            ) : (
              <input className="mt-1 w-full rounded-lg border px-3 py-2 text-sm" value={form[f.k] ?? ""} onChange={e => setForm({ ...form, [f.k]: e.target.value })} />
            )}
          </div>
        ))}
        <div className="md:col-span-2 flex justify-end">
          <Button type="submit" disabled={save.isPending} className="rounded-full bg-brand-green hover:opacity-90">{save.isPending ? "Saving…" : "Save changes"}</Button>
        </div>
      </form>
    </div>
  );
}
