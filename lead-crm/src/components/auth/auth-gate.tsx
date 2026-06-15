import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "@/components/brand/logo";
import { OctopusHero } from "@/components/brand/octopus-hero";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/**
 * Client-side auth wrapper. Renders the app only when a Supabase session
 * exists; otherwise shows the Inkwell login screen. Single-user internal tool —
 * create the user in the Supabase dashboard (Auth → Users).
 */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    setMounted(true);
    try {
      supabase.auth.getSession().then(({ data }) => setSession(data.session));
      const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
      return () => sub.subscription.unsubscribe();
    } catch {
      // Supabase env not configured — show the login screen (sign-in will report the error).
      setSession(null);
    }
  }, []);

  // Avoid SSR/hydration flash — render nothing until mounted on the client.
  if (!mounted) return null;
  if (!session) return <LoginScreen />;
  return <>{children}</>;
}

function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) setError(error.message);
  };

  return (
    <div className="flex min-h-screen w-full">
      {/* left: brand panel */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-gradient-ink p-12 text-white lg:flex">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.12]"
          style={{ backgroundImage: "radial-gradient(#fff 1.2px, transparent 1.2px)", backgroundSize: "22px 22px" }}
        />
        <div className="animate-blob pointer-events-none absolute -right-20 top-10 h-72 w-72 rounded-full bg-white/15 blur-3xl" />
        <div className="relative z-10 flex items-center gap-2.5">
          <Logo size={40} />
          <div>
            <div className="text-lg font-bold" style={{ fontFamily: "var(--font-display)" }}>Inkwell</div>
            <div className="text-xs text-white/70">by Octapus</div>
          </div>
        </div>
        <div className="relative z-10">
          <OctopusHero className="animate-float mb-6 h-44 w-52" />
          <h2 className="text-3xl font-bold leading-tight" style={{ fontFamily: "var(--font-display)" }}>
            Reach every lead,<br />on every channel.
          </h2>
          <p className="mt-3 max-w-sm text-sm text-white/80">
            AI finds prospects, scores them, writes the approach, and sends it for you.
          </p>
        </div>
        <div className="relative z-10 text-xs text-white/60">© {new Date().getFullYear()} Octapus</div>
      </div>

      {/* right: form */}
      <div className="flex w-full items-center justify-center p-8 lg:w-1/2">
        <form onSubmit={submit} className="w-full max-w-sm">
          <div className="mb-6 flex items-center gap-2.5 lg:hidden">
            <Logo size={34} />
            <span className="text-lg font-bold" style={{ fontFamily: "var(--font-display)" }}>Inkwell</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Welcome back</h1>
          <p className="mt-1 text-sm text-[var(--color-muted-foreground)]">Sign in to your workspace.</p>

          <div className="mt-6 grid gap-3">
            <div className="grid gap-1.5">
              <label className="text-sm font-medium" htmlFor="email">Email</label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
            </div>
            <div className="grid gap-1.5">
              <label className="text-sm font-medium" htmlFor="password">Password</label>
              <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <Button type="submit" disabled={loading} className="mt-1 w-full">
              {loading ? "Signing in…" : "Sign in"}
            </Button>
          </div>
          <p className="mt-4 text-xs text-[var(--color-muted-foreground)]">
            No account? Create one in your Supabase project (Auth → Users).
          </p>
        </form>
      </div>
    </div>
  );
}
