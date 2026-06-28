import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ChevronDown, ChevronUp, Phone, MapPin, Trash2 } from "lucide-react";
import { AdminShell } from "@/components/admin-shell";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/orders")({
  head: () => ({ meta: [{ title: "الطلبات - Iron Man Admin" }] }),
  component: AdminOrders,
});

const STATUSES = [
  { value: "pending", label: "قيد المراجعة", color: "bg-yellow-500/15 text-yellow-400" },
  { value: "confirmed", label: "تم التأكيد", color: "bg-sky-500/15 text-sky-400" },
  { value: "shipped", label: "تم الشحن", color: "bg-violet-500/15 text-violet-400" },
  { value: "delivered", label: "تم التسليم", color: "bg-emerald-500/15 text-emerald-400" },
  { value: "cancelled", label: "ملغي", color: "bg-destructive/15 text-destructive" },
];

function AdminOrders() {
  const qc = useQueryClient();
  const [expanded, setExpanded] = useState<string | null>(null);

  const { data: orders = [] } = useQuery({
    queryKey: ["admin-orders"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("*, order_items(*)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  async function updateStatus(id: string, status: string) {
    const { error } = await supabase.from("orders").update({ status }).eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("تم التحديث");
      qc.invalidateQueries({ queryKey: ["admin-orders"] });
    }
  }

  async function deleteOrder(id: string) {
    if (!confirm("متأكد من حذف الطلب؟")) return;
    const { error } = await supabase.from("orders").delete().eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("تم الحذف");
      qc.invalidateQueries({ queryKey: ["admin-orders"] });
    }
  }

  return (
    <AdminShell>
      <div className="p-4 sm:p-6 lg:p-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold mb-1">الطلبات</h1>
        <p className="text-muted-foreground mb-8">إدارة طلبات العملاء</p>

        {orders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-16 text-center text-muted-foreground">
            مفيش طلبات لسه
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((o: any) => {
              const status = STATUSES.find((s) => s.value === o.status) ?? STATUSES[0];
              const isOpen = expanded === o.id;
              return (
                <div key={o.id} className="rounded-2xl border border-border bg-card overflow-hidden">
                  <button
                    onClick={() => setExpanded(isOpen ? null : o.id)}
                    className="w-full p-4 flex items-center gap-4 hover:bg-secondary/40 transition"
                  >
                    <div className="flex-1 text-right">
                      <div className="flex items-center gap-3 mb-1">
                        <span className="font-bold">{o.customer_name}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${status.color}`}>{status.label}</span>
                      </div>
                      <div className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString("ar-EG")}</div>
                    </div>
                    <div className="text-left">
                      <div className="text-lg font-extrabold text-gradient-gold">{Number(o.total).toFixed(0)} ج.م</div>
                      <div className="text-xs text-muted-foreground">{o.order_items?.length ?? 0} منتج</div>
                    </div>
                    {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </button>
                  {isOpen && (
                    <div className="border-t border-border p-5 space-y-4 animate-fade-in">
                      <div className="grid md:grid-cols-2 gap-4 text-sm">
                        <div className="flex items-start gap-2">
                          <Phone className="h-4 w-4 text-primary mt-0.5" />
                          <div>
                            <div className="text-xs text-muted-foreground">التليفون</div>
                            <a href={`tel:${o.customer_phone}`} className="font-semibold hover:text-primary">{o.customer_phone}</a>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <MapPin className="h-4 w-4 text-primary mt-0.5" />
                          <div>
                            <div className="text-xs text-muted-foreground">العنوان</div>
                            <div className="font-semibold">{o.customer_address}</div>
                          </div>
                        </div>
                      </div>
                      {o.notes && (
                        <div className="text-sm">
                          <div className="text-xs text-muted-foreground">ملاحظات</div>
                          <div>{o.notes}</div>
                        </div>
                      )}
                      <div>
                        <div className="text-xs text-muted-foreground mb-2">المنتجات</div>
                        <div className="space-y-1 text-sm">
                          {o.order_items?.map((it: any) => (
                            <div key={it.id} className="flex justify-between border-b border-border pb-1">
                              <span>{it.product_name} × {it.quantity}</span>
                              <span className="font-semibold">{(Number(it.unit_price) * it.quantity).toFixed(2)} ج.م</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-3 pt-2">
                        <select
                          value={o.status}
                          onChange={(e) => updateStatus(o.id, e.target.value)}
                          className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
                        >
                          {STATUSES.map((s) => (
                            <option key={s.value} value={s.value}>{s.label}</option>
                          ))}
                        </select>
                        <button onClick={() => deleteOrder(o.id)} className="inline-flex items-center gap-1 text-sm text-destructive hover:bg-destructive/10 px-3 py-2 rounded-lg">
                          <Trash2 className="h-4 w-4" /> حذف
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AdminShell>
  );
}