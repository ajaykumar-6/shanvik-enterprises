import { Link } from "@tanstack/react-router";
import { Sprout, Menu, Phone } from "lucide-react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { settingsAPI } from "@/services/api";

const nav = [
  { to: "/", label: "Home" },
  { to: "/products", label: "Products" },
  { to: "/#categories", label: "Categories" },
  { to: "/#about", label: "About" },
  { to: "/#contact", label: "Contact" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const { data: s } = useQuery({
    queryKey: ["site_settings"],
    queryFn: async () => await settingsAPI.getSettings(),
  });
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex min-w-0 items-center gap-2">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-green text-white shadow-soft">
            <Sprout className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-lg font-bold leading-tight">Shanvik Enterprises</div>
            <div className="hidden text-xs text-muted-foreground sm:block">Agricultural Machinery Dealer</div>
          </div>
        </Link>
        <nav className="hidden items-center gap-6 lg:flex">
          {nav.map((n) =>
            n.to.startsWith("/#") ? (
              <a key={n.to} href={n.to.slice(1)} className="text-sm font-medium text-foreground/80 hover:text-brand-green">{n.label}</a>
            ) : (
              <Link key={n.to} to={n.to} className="text-sm font-medium text-foreground/80 hover:text-brand-green">{n.label}</Link>
            )
          )}
        </nav>
        <div className="flex items-center gap-2">
          <a href={`tel:${s?.phone || "+919000000000"}`} className="hidden items-center gap-2 rounded-full bg-brand-green px-4 py-2 text-sm font-semibold text-white shadow-soft hover:opacity-90 sm:inline-flex">
            <Phone className="h-4 w-4" /> Call
          </a>
          <button onClick={() => setOpen(!open)} className="lg:hidden rounded-lg p-2 hover:bg-muted" aria-label="Menu">
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>
      {open && (
        <div className="border-t bg-white lg:hidden">
          <div className="mx-auto flex max-w-7xl flex-col px-4 py-3">
            {nav.map((n) =>
              n.to.startsWith("/#") ? (
                <a key={n.to} href={n.to.slice(1)} onClick={() => setOpen(false)} className="py-2 text-sm font-medium">{n.label}</a>
              ) : (
                <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="py-2 text-sm font-medium">{n.label}</Link>
              )
            )}
          </div>
        </div>
      )}
    </header>
  );
}
