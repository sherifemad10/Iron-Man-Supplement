import { createFileRoute, useRouter, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Shield, Lock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { ensureAdminUser } from "@/lib/admin-setup.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/")({
  head: () => ({ meta: [{ title: "تسجيل دخول الإدارة - Iron Man" }] }),
  component: AdminLogin,
});

function AdminLogin() {
  const router = useRouter();
  const ensure = useServerFn(ensureAdminUser);
  const [email, setEmail] = useState("ironManadmin@gmail.com");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // make sure admin account exists (idempotent)
    ensure().catch(() => {});
    // if already signed in as admin, jump to dashboard
    supabase.auth.getUser().then(async ({ data }) => {
      if (data.user) {
        const { data: r } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", data.user.id)
          .eq("role", "admin")
          .maybeSingle();
        if (r) router.navigate({ to: "/admin/dashboard" });
      }
    });
  }, [ensure, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await ensure().catch(() => {});
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      const { data: role } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", data.user.id)
        .eq("role", "admin")
        .maybeSingle();
      if (!role) {
        await supabase.auth.signOut();
        toast.error("هذا الحساب ليس له صلاحيات أدمن");
        return;
      }
      toast.success("تم تسجيل الدخول");
      router.navigate({ to: "/admin/dashboard" });
    } catch (err: any) {
      toast.error(err.message ?? "فشل تسجيل الدخول");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid place-items-center bg-gradient-hero p-4">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 shadow-card">
        <div className="text-center mb-6">
          <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-xl bg-gradient-gold shadow-gold">
            <Shield className="h-7 w-7 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-extrabold">لوحة تحكم الإدارة</h1>
          <p className="text-sm text-muted-foreground mt-1">للأدمن فقط</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-2">الإيميل</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-4 py-3 outline-none focus:border-primary"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2">كلمة المرور</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-4 py-3 outline-none focus:border-primary"
              required
            />
          </div>
          <button
            disabled={loading}
            className="w-full rounded-xl bg-gradient-gold py-3 text-sm font-bold text-primary-foreground shadow-gold disabled:opacity-50"
          >
            <Lock className="inline h-4 w-4 ml-1" />
            {loading ? "جارٍ الدخول..." : "تسجيل الدخول"}
          </button>
        </form>
        <Link to="/" className="block text-center text-xs text-muted-foreground mt-6 hover:text-primary">
          العودة للموقع
        </Link>
      </div>
    </div>
  );
}