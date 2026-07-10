import { Zap } from "lucide-react";

export const metadata = { title: "Admin Login", robots: { index: false } };

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const message =
    error === "rate"
      ? "Terlalu banyak percobaan. Coba lagi beberapa menit."
      : error
        ? "Username atau password salah."
        : null;

  return (
    <div className="grid min-h-[70vh] place-items-center px-4">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-7 shadow-lg">
        <div className="mb-5 flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-primary to-accent text-white">
            <Zap className="h-5 w-5" fill="currentColor" />
          </span>
          <div>
            <p className="text-sm font-extrabold">Admin Panel</p>
            <p className="text-xs text-muted-foreground">Gerai Kelistrikan</p>
          </div>
        </div>

        {message && (
          <p className="mb-4 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {message}
          </p>
        )}

        <form action="/api/admin/login" method="post" className="space-y-3">
          <div>
            <label className="mb-1.5 block text-sm font-medium">Username</label>
            <input
              name="username"
              autoFocus
              required
              autoComplete="username"
              className="h-11 w-full rounded-lg border border-border bg-background px-3 outline-none focus:border-primary"
              placeholder="username"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Password</label>
            <input
              type="password"
              name="password"
              required
              autoComplete="current-password"
              className="h-11 w-full rounded-lg border border-border bg-background px-3 outline-none focus:border-primary"
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            className="h-11 w-full rounded-lg bg-primary font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            Masuk
          </button>
        </form>
      </div>
    </div>
  );
}
