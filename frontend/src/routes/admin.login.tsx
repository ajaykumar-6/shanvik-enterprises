import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { authAPI } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Sprout, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

type Search = { denied?: string };

export const Route = createFileRoute("/admin/login")({
  validateSearch: (s: Record<string, unknown>): Search => ({ denied: s.denied === "1" ? "1" : undefined }),
  head: () => ({ meta: [{ title: "Admin Login — Shanvik Enterprises" }, { name: "robots", content: "noindex" }] }),
  component: LoginPage,
});

function LoginPage() {
  const nav = useNavigate();
  const { denied } = Route.useSearch();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [needsSetup, setNeedsSetup] = useState<boolean | null>(null);

  useEffect(() => { if (denied) toast.error("This account is not an administrator."); }, [denied]);

  useEffect(() => {
    authAPI.checkSetupStatus()
      .then(({ needsSetup }) => setNeedsSetup(needsSetup))
      .catch(() => setNeedsSetup(false));

    authAPI.getProfile()
      .then(() => { window.location.href = "/admin"; })
      .catch(() => {});
  }, []);

  const signIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await authAPI.login(email, password);
      toast.success("Welcome!");
      window.location.href = "/admin";
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Sign-in failed");
      setBusy(false);
    }
  };

  const setup = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await authAPI.registerFirstAdmin(email, password, email.split("@")[0]);
      toast.success("Admin account created!");
      window.location.href = "/admin";
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Registration failed");
      setBusy(false);
    }
  };

  const isSetup = needsSetup === true;

  return (
    <div className="grid min-h-screen place-items-center bg-brand-green-soft/40 px-4">
      <div className="w-full max-w-md rounded-2xl border bg-card p-8 shadow-card">
        <Link to="/" className="mb-6 flex items-center gap-2">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand-green text-white"><Sprout className="h-5 w-5" /></div>
          <span className="font-bold">Shanvik Enterprises</span>
        </Link>
        <h1 className="text-2xl font-bold">{isSetup ? "Create admin account" : "Admin sign in"}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {isSetup
            ? "First time setup: this account will become the single admin."
            : "Restricted area — for shop administrators only."}
        </p>
        <form onSubmit={isSetup ? setup : signIn} className="mt-6 space-y-3">
          <div>
            <label className="text-xs font-semibold uppercase text-muted-foreground">Email</label>
            <input type="email" required className="mt-1 w-full rounded-lg border px-3 py-2 text-sm" value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase text-muted-foreground">Password</label>
            <input type="password" required minLength={8} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm" value={password} onChange={e => setPassword(e.target.value)} />
          </div>
          <Button type="submit" disabled={busy || needsSetup === null} className="w-full rounded-full bg-brand-green hover:opacity-90">
            <ShieldCheck className="mr-2 h-4 w-4" /> {busy ? "Please wait…" : (isSetup ? "Create admin" : "Sign in")}
          </Button>
        </form>
        <div className="mt-4 text-xs text-muted-foreground">
          <Link to="/" className="text-brand-green underline">Back to site</Link>
        </div>
      </div>
    </div>
  );
}
