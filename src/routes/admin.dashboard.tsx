import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Users, Package, ShoppingBag, DollarSign } from "lucide-react";
import { AdminShell } from "@/components/admin-shell";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin/dashboard")({
  head: () => ({ meta: [{ title: "لوحة التحكم - Iron Man Admin" }] }),
  component: Dashboard,
});

function Dashboard() {
  const { data: stats } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const [visitsRes, productsRes, ordersRes] = await Promise.all([
        supabase.from("site_visits").select("id", { count: "exact", head: true }),
        supabase.from("products").select("id", { count: "exact", head: true }),
        supabase.from("orders").select("total, status, created_at"),
      ]);
      const orders = ordersRes.data ?? [];
      const revenue = orders.reduce((s, o: any) => s + Number(o.total), 0);
      const pending = orders.filter((o: any) => o.status === "pending").length;
      return {
        visits: visitsRes.count ?? 0,
        products: productsRes.count ?? 0,
        orders: orders.length,
        revenue,
        pending,
      };
    },
  });

  const { data: recentOrders = [] } = useQuery({
    queryKey: ["admin-recent-orders"],
    queryFn: async () => {
      const { data } = await supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(5);
      return data ?? [];
    },
  });

  const cards = [
    { label: "إجمالي الزوار", value: stats?.visits ?? "—", icon: Users, color: "text-sky-400" },
    { label: "عدد المنتجات", value: stats?.products ?? "—", icon: Package, color: "text-violet-400" },
    { label: "إجمالي الطلبات", value: stats?.orders ?? "—", icon: ShoppingBag, color: "text-primary" },
    { label: "إجمالي المبيعات", value: stats ? `${stats.revenue.toFixed(0)} ج.م` : "—", icon: DollarSign, color: "text-emerald-400" },
  ];

  return (
    <AdminShell>
      <div className="p-4 sm:p-6 lg:p-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold mb-1">لوحة التحكم</h1>
        <p className="text-muted-foreground mb-8">نظرة عامة على أداء الموقع</p>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {cards.map((c, i) => (
            <div key={i} className="rounded-2xl border border-border bg-card p-5">
              <div className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-secondary ${c.color}`}>
                <c.icon className="h-5 w-5" />
              </div>
              <div className="text-sm text-muted-foreground">{c.label}</div>
              <div className="text-2xl font-extrabold mt-1">{c.value}</div>
            </div>
          ))}
        </div>

        {stats && stats.pending > 0 && (
          <div className="mb-6 rounded-xl border border-primary/30 bg-primary/10 p-4 text-sm">
            <span className="font-bold text-primary">{stats.pending}</span> طلب جديد في انتظار المراجعة
          </div>
        )}

        <div className="rounded-2xl border border-border bg-card">
          <div className="p-5 border-b border-border">
            <h2 className="text-lg font-bold">أحدث الطلبات</h2>
          </div>
          <div className="divide-y divide-border">
            {recentOrders.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground text-sm">مفيش طلبات لسه</div>
            ) : (
              recentOrders.map((o: any) => (
                <div key={o.id} className="p-4 flex items-center justify-between text-sm">
                  <div>
                    <div className="font-semibold">{o.customer_name}</div>
                    <div className="text-xs text-muted-foreground">{o.customer_phone}</div>
                  </div>
                  <div className="text-left">
                    <div className="font-bold text-primary">{Number(o.total).toFixed(0)} ج.م</div>
                    <div className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleDateString("ar-EG")}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}