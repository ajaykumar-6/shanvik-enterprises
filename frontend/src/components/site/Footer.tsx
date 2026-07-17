import { useQuery } from "@tanstack/react-query";
import { settingsAPI } from "@/services/api";
import { Instagram, Facebook, Youtube, Phone, Mail, MapPin } from "lucide-react";
import { Link } from "@tanstack/react-router";

export function Footer() {
  const { data: s } = useQuery({
    queryKey: ["site_settings"],
    queryFn: async () => await settingsAPI.getSettings(),
  });
  return (
    <footer className="mt-16 border-t bg-secondary/40">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3 lg:px-8">
        <div>
          <div className="text-lg font-bold">Shanvik Enterprises</div>
          <p className="mt-2 text-sm text-muted-foreground">Your trusted agricultural machinery & farming equipment dealer.</p>
        </div>
        <div>
          <div className="text-sm font-semibold">Quick Links</div>
          <div className="mt-2 flex flex-col gap-1 text-sm">
            <Link to="/" className="hover:text-brand-green">Home</Link>
            <Link to="/products" className="hover:text-brand-green">Products</Link>
            <a href="/#about" className="hover:text-brand-green">About</a>
            <a href="/#contact" className="hover:text-brand-green">Contact</a>
            <Link to="/admin/login" className="mt-2 text-xs text-muted-foreground hover:text-brand-green">Admin Login</Link>
          </div>
        </div>
        <div>
          <div className="text-sm font-semibold">Get In Touch</div>
          <div className="mt-2 space-y-1 text-sm text-muted-foreground">
            {s?.phone && <div className="flex items-center gap-2"><Phone className="h-4 w-4" /> {s.phone}</div>}
            {s?.email && <div className="flex items-center gap-2"><Mail className="h-4 w-4" /> {s.email}</div>}
            {s?.address && <div className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4" /> {s.address}</div>}
          </div>
          <div className="mt-3 flex gap-3">
            {s?.instagram && (
              <a href={s.instagram.startsWith("http") ? s.instagram : `https://${s.instagram}`} target="_blank" rel="noreferrer" aria-label="Instagram">
                <Instagram className="h-5 w-5 text-brand-green" />
              </a>
            )}
            {s?.facebook && (
              <a href={s.facebook.startsWith("http") ? s.facebook : `https://${s.facebook}`} target="_blank" rel="noreferrer" aria-label="Facebook">
                <Facebook className="h-5 w-5 text-brand-green" />
              </a>
            )}
            {s?.youtube && (
              <a href={s.youtube.startsWith("http") ? s.youtube : `https://${s.youtube}`} target="_blank" rel="noreferrer" aria-label="YouTube">
                <Youtube className="h-5 w-5 text-brand-green" />
              </a>
            )}
          </div>
        </div>
      </div>
      <div className="border-t py-4 text-center text-xs text-muted-foreground">© {new Date().getFullYear()} Shanvik Enterprises. All rights reserved.</div>
    </footer>
  );
}
