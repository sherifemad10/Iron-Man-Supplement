import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { SiteHeader, SiteFooter } from "@/components/site-header";
import { useCart } from "@/lib/cart";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { CheckCircle2 } from "lucide-react";
import { sendOrderEmail } from "@/lib/email";

export const Route = createFileRoute("/checkout")({
  head: () => ({ meta: [{ title: "إتمام الطلب - Iron Man" }] }),
  component: CheckoutPage,
});

const schema = z.object({
  name: z.string().trim().min(2, "الاسم مطلوب").max(100),
  phone: z.string().trim().regex(/^[0-9+\s-]{8,20}$/, "رقم تليفون غير صحيح"),
  address: z.string().trim().min(10, "العنوان مطلوب بالتفصيل").max(500),
  notes: z.string().trim().max(500).optional(),
});

function CheckoutPage() {
  const router = useRouter();
  const { items, total, clear } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", address: "", notes: "" });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (items.length === 0) {
      toast.error("السلة فاضية");
      return;
    }
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }
    setSubmitting(true);
    try {
      const orderId = crypto.randomUUID();
      const { error } = await supabase.from("orders").insert({
        id: orderId,
        customer_name: parsed.data.name,
        customer_phone: parsed.data.phone,
        customer_address: parsed.data.address,
        notes: parsed.data.notes ?? null,
        total: total,
        status: "pending",
      });
      if (error) throw error;
      const { error: itemsErr } = await supabase.from("order_items").insert(
        items.map((i) => ({
          order_id: orderId,
          product_id: i.id,
          product_name: i.name,
          unit_price: i.price,
          quantity: i.quantity,
        }))
      );
      if (itemsErr) throw itemsErr;

      // إرسال إشعار بالطلب الجديد عبر EmailJS
      try {
        await sendOrderEmail({
          orderId,
          customerName: parsed.data.name,
          customerPhone: parsed.data.phone,
          customerAddress: parsed.data.address,
          notes: parsed.data.notes,
          total,
          items: items.map((i) => ({ name: i.name, quantity: i.quantity, price: i.price })),
        });
      } catch (mailErr) {
        console.error("EmailJS error:", mailErr);
      }

      clear();
      setSuccess(orderId);
    } catch (err: any) {
      toast.error("حصل خطأ، حاول تاني");
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <div className="min-h-screen flex flex-col">
        <SiteHeader />
        <div className="container mx-auto px-4 py-20 flex-1 max-w-xl text-center">
          <div className="mx-auto mb-6 grid h-20 w-20 place-items-center rounded-full bg-primary/15 text-primary">
            <CheckCircle2 className="h-12 w-12" />
          </div>
          <h1 className="text-3xl font-extrabold">تم استلام طلبك!</h1>
          <p className="mt-3 text-muted-foreground">
            هنتواصل معاك في أقرب وقت لتأكيد الطلب وتحديد موعد التوصيل. الدفع كاش عند الاستلام.
          </p>
          <div className="mt-2 text-xs text-muted-foreground">رقم الطلب: {success.slice(0, 8)}</div>
          <button
            onClick={() => router.navigate({ to: "/" })}
            className="mt-8 rounded-xl bg-gradient-gold px-6 py-3 text-sm font-bold text-primary-foreground shadow-gold"
          >
            العودة للرئيسية
          </button>
        </div>
        <SiteFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <div className="container mx-auto px-4 py-10 flex-1 max-w-4xl">
        <h1 className="text-3xl font-extrabold mb-2">إتمام الطلب</h1>
        <p className="text-muted-foreground mb-8">الدفع كاش عند الاستلام — املأ بياناتك وهنتواصل معاك</p>
        <form onSubmit={handleSubmit} className="grid md:grid-cols-[1fr_320px] gap-6">
          <div className="space-y-4 rounded-2xl border border-border bg-card p-6">
            <div>
              <label className="block text-sm font-semibold mb-2">الاسم بالكامل</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-border bg-background px-4 py-3 outline-none focus:border-primary"
                placeholder="مثال: أحمد محمد"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">رقم التليفون</label>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                type="tel"
                className="w-full rounded-xl border border-border bg-background px-4 py-3 outline-none focus:border-primary"
                placeholder="010xxxxxxxx"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">العنوان بالتفصيل</label>
              <textarea
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full rounded-xl border border-border bg-background px-4 py-3 outline-none focus:border-primary min-h-[100px]"
                placeholder="المحافظة، المدينة، الشارع، رقم العقار..."
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">ملاحظات (اختياري)</label>
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="w-full rounded-xl border border-border bg-background px-4 py-3 outline-none focus:border-primary"
              />
            </div>
          </div>
          <aside className="rounded-2xl border border-border bg-card p-5 h-fit">
            <h3 className="font-bold mb-4">ملخص الطلب</h3>
            <div className="space-y-2 mb-4 text-sm">
              {items.map((i) => (
                <div key={i.id} className="flex justify-between">
                  <span className="truncate">{i.name} × {i.quantity}</span>
                  <span className="font-semibold">{(i.price * i.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-border pt-3 flex justify-between font-extrabold text-base">
              <span>المجموع</span>
              <span className="text-gradient-gold">{total.toFixed(2)} ج.م</span>
            </div>
            <button
              type="submit"
              disabled={submitting || items.length === 0}
              className="mt-4 w-full rounded-xl bg-gradient-gold py-3 text-sm font-bold text-primary-foreground shadow-gold disabled:opacity-50"
            >
              {submitting ? "جارٍ الإرسال..." : "تأكيد الطلب"}
            </button>
            <div className="mt-3 text-xs text-center text-muted-foreground">دفع عند الاستلام</div>
          </aside>
        </form>
      </div>
      <SiteFooter />
    </div>
  );
}