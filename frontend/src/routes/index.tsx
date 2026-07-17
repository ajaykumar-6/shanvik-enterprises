import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { productAPI, categoryAPI, offerAPI, settingsAPI, inquiryAPI } from "@/services/api";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { ProductCard, type ProductRow } from "@/components/site/ProductCard";
import { SmartImage } from "@/components/site/SmartImage";
import { Button } from "@/components/ui/button";
import { ArrowRight, ShieldCheck, IndianRupee, Award, Headphones, Users, Truck, Phone, Mail, MapPin, Clock, Send, Sparkles } from "lucide-react";
import heroFarm from "@/assets/hero-farm.jpg";
import catRotary from "@/assets/cat-rotary.jpg";
import catSprayer from "@/assets/cat-sprayer.jpg";
import catCutter from "@/assets/cat-cutter.jpg";
import catSprinkler from "@/assets/cat-sprinkler.jpg";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Shanvik Enterprises — Agricultural Machinery & Farming Equipment Dealer" },
      { name: "description", content: "Trusted dealer of rotary tillers, cultivators, balers, grass cutters, sprayers, sprinklers, pumps and farming accessories at competitive prices." },
      { property: "og:title", content: "Shanvik Enterprises — Agricultural Machinery Dealer" },
      { property: "og:description", content: "Everything farmers need in one place — genuine agricultural machinery & farming equipment." },
      { property: "og:type", content: "website" },
    ],
  }),
  component: Home,
});

const categoryFallbacks: Record<string, string> = {
  "rotary-tillers": catRotary,
  "battery-sprayers": catSprayer,
  "grass-cutters": catCutter,
  "brush-cutters": catCutter,
  "power-weeders": catCutter,
  "sprinklers": catSprinkler,
};

function Home() {
  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => await categoryAPI.getCategories(),
  });
  const { data: featured = [] } = useQuery({
    queryKey: ["products", "featured"],
    queryFn: async () => await productAPI.getProducts({ featured: true, limit: 8 }),
  });
  const { data: recent = [] } = useQuery({
    queryKey: ["products", "recent"],
    queryFn: async () => await productAPI.getProducts({ limit: 8 }),
  });
  const showProducts = (featured.length > 0 ? featured : recent) as ProductRow[];
  const { data: offers = [] } = useQuery({
    queryKey: ["offers"],
    queryFn: async () => await offerAPI.getOffers(),
  });
  const { data: s } = useQuery({
    queryKey: ["site_settings"],
    queryFn: async () => await settingsAPI.getSettings(),
  });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      {/* Hero */}
      <section id="home" className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroFarm} alt="Tractor working in green farm field" width={1920} height={1080} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/80 to-white/40" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-28 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand-green-soft px-3 py-1 text-xs font-semibold text-brand-green">
              <Sparkles className="h-3.5 w-3.5" /> Trusted Agricultural Dealer
            </span>
            <h1 className="mt-4 text-4xl font-black leading-tight tracking-tight text-foreground sm:text-5xl md:text-6xl">
              Every Delivery Builds Trust. Every Service Builds Relationships
            </h1>
            <p className="mt-4 text-base text-muted-foreground sm:text-lg">
              We supply genuine agricultural machinery, cultivators, rotary tillers, balers, grass cutters, power sprayers, battery sprayers, pesticides, sprinklers, irrigation equipment, and farming accessories at competitive prices.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild size="lg" className="rounded-full bg-brand-green px-6 hover:opacity-90">
                <Link to="/products">Browse Products <ArrowRight className="ml-2 h-4 w-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-full">
                <a href="#contact">Contact Us</a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionTitle eyebrow="Shop by Category" title="Product Categories" subtitle="Everything farmers need in one place — from machinery to irrigation." />
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {categories.map((c) => (
            <Link key={c.id} to="/category/$slug" params={{ slug: c.slug }} className="group rounded-2xl border bg-card p-4 shadow-soft transition hover:-translate-y-0.5 hover:shadow-card">
              <div className="aspect-square overflow-hidden rounded-xl bg-brand-green-soft">
                <SmartImage src={c.image_url} alt={c.name} fallback={categoryFallbacks[c.slug]} className="h-full w-full object-cover transition group-hover:scale-105" />
              </div>
              <div className="mt-3 text-sm font-semibold">{c.name}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section id="products" className="bg-secondary/40 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <SectionTitle eyebrow="Featured" title={featured.length ? "Featured Products" : "Latest Products"} subtitle="Popular picks from our catalogue." />
            <Button asChild variant="outline" className="rounded-full">
              <Link to="/products">View all</Link>
            </Button>
          </div>
          {showProducts.length === 0 ? (
            <EmptyProducts />
          ) : (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {showProducts.map((p) => <ProductCard key={p.id} p={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* Offers */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionTitle eyebrow="Deals" title="Latest Offers" subtitle="Limited-period discounts and value adds." />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {offers.map((o) => (
            <div key={o.id} className="rounded-2xl border bg-gradient-to-br from-brand-green-soft to-white p-5 shadow-soft">
              <div className="flex items-center gap-2 text-brand-green">
                <Sparkles className="h-5 w-5" />
                {o.percentage != null && <span className="text-2xl font-black">{o.percentage}%</span>}
                <span className="text-xs font-bold uppercase tracking-wide">OFF</span>
              </div>
              <div className="mt-2 text-lg font-bold">{o.title}</div>
              {o.description && <p className="mt-1 text-sm text-muted-foreground">{o.description}</p>}
              {o.expiry && <div className="mt-2 text-xs text-muted-foreground">Valid until {new Date(o.expiry).toLocaleDateString("en-IN")}</div>}
            </div>
          ))}
          {offers.length === 0 && <div className="text-sm text-muted-foreground">No active offers.</div>}
        </div>
      </section>

      {/* Why Choose */}
      <section className="bg-brand-green-soft/40 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionTitle eyebrow="Why Us" title="Why Choose Shanvik Enterprises" subtitle="Reliable products, honest prices, expert help." />
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: ShieldCheck, t: "Genuine Products", d: "Only authentic machinery and equipment from leading brands." },
              { icon: Award, t: "Trusted Dealer", d: "Years of experience serving farmers across the region." },
              { icon: IndianRupee, t: "Competitive Prices", d: "Best-in-class prices without compromising quality." },
              { icon: Users, t: "Multiple Brands", d: "Wide selection to match every farm and every budget." },
              { icon: Headphones, t: "Expert Guidance", d: "We help you pick the right tool for the job." },
              { icon: Truck, t: "After-Sales Support", d: "Installation help, spares and service assistance." },
            ].map((f) => (
              <div key={f.t} className="flex gap-4 rounded-2xl border bg-card p-5 shadow-soft">
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-green text-white"><f.icon className="h-5 w-5" /></div>
                <div>
                  <div className="font-semibold">{f.t}</div>
                  <p className="mt-1 text-sm text-muted-foreground">{f.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 md:grid-cols-2">
          <div>
            <SectionTitle eyebrow="About Us" title="Farming equipment you can rely on" />
            <p className="mt-4 text-muted-foreground">
              Shanvik Enterprises is a trusted agricultural machinery dealer providing high-quality farming equipment and accessories.
              We offer products from leading brands including rotary tillers, cultivators, balers, grass cutters, sprayers, irrigation
              equipment, pesticides, fertilizers, and many other agricultural products.
            </p>
            <p className="mt-3 text-muted-foreground">
              Our goal is to provide farmers with reliable products at affordable prices backed by excellent customer service.
            </p>
          </div>
          <div className="rounded-3xl border bg-brand-green-soft/50 p-2 shadow-card">
            <img src={heroFarm} alt="Farm equipment" className="h-full w-full rounded-2xl object-cover" loading="lazy" />
          </div>
        </div>
      </section>

      {/* Contact */}
      <ContactSection s={s} />

      <Footer />
    </div>
  );
}

function SectionTitle({ eyebrow, title, subtitle }: { eyebrow?: string; title: string; subtitle?: string }) {
  return (
    <div>
      {eyebrow && <div className="text-xs font-bold uppercase tracking-wider text-brand-green">{eyebrow}</div>}
      <h2 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">{title}</h2>
      {subtitle && <p className="mt-2 max-w-2xl text-muted-foreground">{subtitle}</p>}
    </div>
  );
}

function EmptyProducts() {
  return (
    <div className="mt-8 rounded-2xl border border-dashed bg-card p-10 text-center">
      <div className="text-sm text-muted-foreground">Products will appear here once added from the admin dashboard.</div>
    </div>
  );
}

function ContactSection({ s }: { s: any }) {
  const [form, setForm] = useState({ name: "", phone: "", message: "" });
  const [loading, setLoading] = useState(false);
  const wa = (s?.whatsapp || s?.phone || "").replace(/[^\d]/g, "");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.phone) {
      toast.error("Please add your name and phone number.");
      return;
    }

    setLoading(true);
    try {
      await inquiryAPI.createInquiry({
        name: form.name,
        phone: form.phone,
        message: form.message || "Please contact me about your products.",
      });

      toast.success("Thanks! Your inquiry has been submitted.");
      
      const text = `Inquiry from ${form.name} (${form.phone}): ${form.message || "Please contact me about your products."}`;
      setForm({ name: "", phone: "", message: "" });

      if (wa) {
        window.open(`https://wa.me/${wa}?text=${encodeURIComponent(text)}`, "_blank");
      }
    } catch (err: any) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to submit inquiry. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contact" className="bg-secondary/40 py-16">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 md:grid-cols-2 lg:px-8">
        <div>
          <SectionTitle eyebrow="Contact" title="Get in touch" subtitle="Visit our shop or reach out — we're happy to help." />
          <div className="mt-6 space-y-3 text-sm">
            {s?.phone && <div className="flex items-center gap-3"><Phone className="h-4 w-4 text-brand-green" /> <a href={`tel:${s.phone}`}>{s.phone}</a></div>}
            {s?.email && <div className="flex items-center gap-3"><Mail className="h-4 w-4 text-brand-green" /> <a href={`mailto:${s.email}`}>{s.email}</a></div>}
            {s?.address && <div className="flex items-start gap-3"><MapPin className="mt-0.5 h-4 w-4 text-brand-green" /> {s.address}</div>}
            {s?.hours && <div className="flex items-center gap-3"><Clock className="h-4 w-4 text-brand-green" /> {s.hours}</div>}
          </div>
          {s?.map_embed_url && (
            <div className="mt-6 overflow-hidden rounded-2xl border shadow-soft">
              <iframe src={s.map_embed_url} title="Map" width="100%" height="260" style={{ border: 0 }} loading="lazy" />
            </div>
          )}
        </div>
        <form onSubmit={submit} className="rounded-2xl border bg-card p-6 shadow-soft">
          <h3 className="text-lg font-bold">Send an inquiry</h3>
          <div className="mt-4 space-y-3">
            <input className="w-full rounded-lg border px-3 py-2 text-sm" placeholder="Your name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} disabled={loading} />
            <input className="w-full rounded-lg border px-3 py-2 text-sm" placeholder="Phone number" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} disabled={loading} />
            <textarea className="w-full rounded-lg border px-3 py-2 text-sm" placeholder="How can we help?" rows={4} value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} disabled={loading} />
            <Button type="submit" className="w-full rounded-full bg-brand-green hover:opacity-90" disabled={loading}>
              <Send className="mr-2 h-4 w-4" /> {loading ? "Sending..." : "Send Inquiry"}
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}
