import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { ArrowRight, Lock, Mail, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/logo";
import { api } from "@/lib/api";
import { useAdminAuth } from "@/hooks/use-admin-auth";
import type { AdminRole } from "@/types";

const loginSchema = z.object({
  email: z.string().email("Enter a valid newsroom email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

function AdminLoginPage() {
  const navigate = useNavigate();
  const { loginWithToken } = useAdminAuth();
  const [email, setEmail] = useState("aman@jabalpurbreaking.com");
  const [password, setPassword] = useState("admin123");
  const [selectedRole, setSelectedRole] = useState<AdminRole>("admin");
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = loginSchema.safeParse({ email, password });
    if (!result.success) {
      const fieldErrors: { email?: string; password?: string } = {};
      for (const issue of result.error.issues) {
        if (issue.path[0] === "email") fieldErrors.email = issue.message;
        if (issue.path[0] === "password") fieldErrors.password = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      const res = await api.auth.login({ email, password, role: selectedRole });
      loginWithToken(res.user, res.token);
      toast.success(`Signed in as ${res.user.role.toUpperCase()} (JWT Verified)`);
      const target =
        res.user.role === "editor"
          ? "/editor/dashboard"
          : res.user.role === "reporter"
            ? "/reporter/dashboard"
            : "/admin/dashboard";
      navigate({ to: target });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="dark grid min-h-screen bg-[#0d0d10] text-white lg:grid-cols-[1.05fr_1fr]">
      {/* Red Branded Panel */}
      <div className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#dc2626] via-[#b91c1c] to-[#450a0a] p-8 text-white md:p-12">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-black/30 blur-3xl" />

        <Link to="/" aria-label="Go to homepage" className="relative flex w-fit items-center gap-3">
          <img
            src="/logo.png"
            alt="JB Jabalpur Breaking"
            className="h-12 w-12 rounded-lg object-cover shadow-lg ring-2 ring-white/30"
          />
          <div>
            <p className="font-display text-2xl font-black uppercase italic tracking-tight">
              Jabalpur Breaking
            </p>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-red-100/90">
              Editorial &amp; Newsroom CMS
            </p>
          </div>
        </Link>

        <div className="relative my-10 max-w-md space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider backdrop-blur">
            <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
            Live Newsroom Desk
          </span>
          <h1 className="font-display text-3xl font-extrabold leading-tight md:text-4xl">
            जबलपुर की हर बड़ी खबर, एक क्लिक में प्रकाशित।
          </h1>
          <p className="text-sm leading-relaxed text-red-100/85">
            Manage Hindi breaking news, zone &amp; area coverage, TipTap rich articles, SEO &amp;
            structured data, homepage blocks, and ad slots from one unified workspace.
          </p>
        </div>

        <div className="relative grid grid-cols-3 gap-3 border-t border-white/20 pt-6 text-xs">
          <div>
            <p className="text-xl font-extrabold">24×7</p>
            <p className="text-red-100/80">Live Ticker</p>
          </div>
          <div>
            <p className="text-xl font-extrabold">5 Zones</p>
            <p className="text-red-100/80">Local Coverage</p>
          </div>
          <div>
            <p className="text-xl font-extrabold">100/100</p>
            <p className="text-red-100/80">SEO Ready</p>
          </div>
        </div>
      </div>

      {/* Login Form Panel */}
      <div className="flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-md space-y-6 rounded-2xl border border-white/10 bg-[#141418] p-7 shadow-2xl">
          <div className="flex items-center justify-between">
            <Link to="/" aria-label="Go to homepage">
              <Logo size="sm" />
            </Link>
            <span className="rounded bg-primary/15 px-2 py-0.5 text-[10px] font-bold uppercase text-red-400">
              Staff Portal
            </span>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-white">Sign in to Newsroom</h2>
            <p className="mt-1 text-sm text-slate-400">
              Choose a role or enter your staff credentials to continue.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: "admin", label: "Admin", email: "aman@jabalpurbreaking.com" },
                { id: "editor", label: "Editor", email: "priya@jabalpurbreaking.com" },
                { id: "reporter", label: "Reporter", email: "rahul@jabalpurbreaking.com" },
              ] as const
            ).map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setSelectedRole(preset.id);
                  setEmail(preset.email);
                }}
                className={`flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-xs font-bold transition-colors ${
                  selectedRole === preset.id
                    ? "border-primary bg-primary text-white"
                    : "border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.08]"
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {preset.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-300">Work email</span>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-10 w-full rounded-lg border border-white/10 bg-black/30 pl-9 pr-3 text-sm text-white outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
                />
              </div>
              {errors.email && <p className="text-xs text-red-400">{errors.email}</p>}
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-300">Password</span>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-10 w-full rounded-lg border border-white/10 bg-black/30 pl-9 pr-3 text-sm text-white outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
                />
              </div>
              {errors.password && <p className="text-xs text-red-400">{errors.password}</p>}
            </label>

            <div className="flex items-center justify-between text-xs text-slate-400">
              <label className="flex items-center gap-2">
                <input type="checkbox" defaultChecked className="accent-primary" />
                Keep me signed in
              </label>
              <span className="text-red-400">SSO enabled</span>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary text-sm font-bold text-white shadow-lg shadow-red-950/30 transition-colors hover:bg-brand-dark disabled:opacity-60"
            >
              {submitting ? "Signing in..." : `Sign in as ${selectedRole}`}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export const Route = createFileRoute("/admin/login")({
  component: AdminLoginPage,
});
