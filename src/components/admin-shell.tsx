import { Link, useRouter, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, Package, ShoppingBag, LogOut, ExternalLink, Menu, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useAdminAuth } from "@/lib/use-admin";
import { supabase } from "@/integrations/supabase/client";

export function AdminShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { loading, isAdmin } = useAdminAuth();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!loading && !isAdmin) router.navigate({ to: "/admin" });
  }, [loading, isAdmin, router]);

  if (loading || !isAdmin) {
    return <div className="min-h-screen grid place-items-center text-muted-foreground">جارٍ التحقق...</div>;
  }

  const nav = [
    { to: "/admin/dashboard", label: "لوحة التحكم", icon: LayoutDashboard },
    { to: "/admin/products", label: "المنتجات", icon: Package },
    { to: "/admin/orders", label: "الطلبات", icon: ShoppingBag },
  ];

  async function logout() {
    await supabase.auth.signOut();
    router.navigate({ to: "/admin" });
  }

  const sidebarBody = (
    <>
      <div className="p-5 border-b border-border flex items-center justify-between">
        <div>
          <div className="text-lg font-extrabold text-gradient-gold">IRON MAN</div>
          <div className="text-[10px] text-muted-foreground tracking-widest">ADMIN PANEL</div>
        </div>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-2 rounded-md hover:bg-secondary"
          aria-label="إغلاق"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {nav.map((n) => {
          const active = pathname === n.to;
          return (
            <Link
              key={n.to}
              to={n.to}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
                active ? "bg-gradient-gold text-primary-foreground shadow-gold" : "text-foreground/80 hover:bg-secondary"
              }`}
            >
              <n.icon className="h-4 w-4" />
              {n.label}
            </Link>
          );
        })}
      </nav>
      <div className="p-3 border-t border-border space-y-1">
        <a href="/" target="_blank" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-secondary">
          <ExternalLink className="h-4 w-4" /> عرض الموقع
        </a>
        <button onClick={logout} className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-destructive/15 text-destructive">
          <LogOut className="h-4 w-4" /> تسجيل خروج
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-border bg-card px-4 py-3">
        <button
          onClick={() => setMobileOpen(true)}
          className="p-2 rounded-md hover:bg-secondary"
          aria-label="فتح القائمة"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="text-right">
          <div className="text-sm font-extrabold text-gradient-gold leading-none">IRON MAN</div>
          <div className="text-[9px] text-muted-foreground tracking-widest">ADMIN PANEL</div>
        </div>
      </header>

      <aside className="hidden lg:flex w-64 shrink-0 border-l border-border bg-card flex-col">
        {sidebarBody}
      </aside>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative ms-auto w-72 max-w-[85%] h-full border-l border-border bg-card flex flex-col">
            {sidebarBody}
          </aside>
        </div>
      )}

      <main className="flex-1 min-w-0 overflow-x-hidden">{children}</main>
    </div>
  );
}