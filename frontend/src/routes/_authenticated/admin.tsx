import { createFileRoute, Link, Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { authAPI } from "@/services/api";
import { LayoutDashboard, Package, Tags, Sparkles, Settings, LogOut, Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Admin — Shanvik Enterprises" }, { name: "robots", content: "noindex" }] }),
  component: AdminLayout,
});

const items = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/categories", label: "Categories", icon: Tags },
  { to: "/admin/offers", label: "Offers", icon: Sparkles },
  { to: "/admin/settings", label: "Contact Info", icon: Settings },
];

function AdminLayout() {
  const nav = useNavigate();
  const loc = useLocation();
  const signOut = async () => {
    await authAPI.logout();
    nav({ to: "/admin/login" as any });
  };
  return (
    <div className="min-h-screen bg-secondary/30">
      <aside className="fixed inset-y-0 left-0 hidden w-60 border-r bg-white p-4 md:block">
        <Link to="/" className="mb-6 flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-brand-green text-white"><Sprout className="h-4 w-4" /></div>
          <div className="text-sm font-bold">Shanvik Admin</div>
        </Link>
        <nav className="space-y-1">
          {items.map(it => {
            const active = it.exact ? loc.pathname === it.to : loc.pathname.startsWith(it.to);
            return (
              <Link key={it.to} to={it.to as any} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${active ? "bg-brand-green text-white" : "hover:bg-muted"}`}>
                <it.icon className="h-4 w-4" /> {it.label}
              </Link>
            );
          })}
        </nav>
        <Button variant="ghost" onClick={signOut} className="mt-6 w-full justify-start text-muted-foreground">
          <LogOut className="mr-2 h-4 w-4" /> Sign out
        </Button>
      </aside>
      <div className="md:hidden border-b bg-white p-3 flex items-center justify-between">
        <div className="font-bold">Shanvik Admin</div>
        <Button variant="ghost" size="sm" onClick={signOut}><LogOut className="h-4 w-4" /></Button>
      </div>
      <div className="md:hidden overflow-x-auto border-b bg-white">
        <div className="flex gap-1 p-2">
          {items.map(it => (
            <Link key={it.to} to={it.to as any} className="whitespace-nowrap rounded-lg px-3 py-1.5 text-sm hover:bg-muted">{it.label}</Link>
          ))}
        </div>
      </div>
      <main className="md:ml-60 p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  );
}
