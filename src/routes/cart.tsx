import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { SiteHeader, SiteFooter } from "@/components/site-header";
import { useCart } from "@/lib/cart";
import { useProductImage } from "@/lib/product-image";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "سلة المشتريات - Iron Man" }] }),
  component: CartPage,
});

function CartRow({ item, onRemove, onQty }: any) {
  const img = useProductImage(item.image_url);
  return (
    <div className="flex gap-4 rounded-xl border border-border bg-card p-3">
      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-gradient-hero">
        {img && <img src={img} alt={item.name} className="h-full w-full object-cover" />}
      </div>
      <div className="flex-1 flex flex-col">
        <div className="font-bold text-sm">{item.name}</div>
        <div className="text-primary font-extrabold mt-1">{item.price} ج.م</div>
        <div className="mt-auto flex items-center justify-between">
          <div className="flex items-center rounded-lg border border-border">
            <button onClick={() => onQty(item.id, item.quantity - 1)} className="h-8 w-8 grid place-items-center"><Minus className="h-3 w-3" /></button>
            <div className="w-8 text-center text-sm font-bold">{item.quantity}</div>
            <button onClick={() => onQty(item.id, item.quantity + 1)} className="h-8 w-8 grid place-items-center"><Plus className="h-3 w-3" /></button>
          </div>
          <button onClick={() => onRemove(item.id)} className="text-destructive p-2 hover:bg-destructive/10 rounded-md">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

function CartPage() {
  const { items, remove, setQty, total } = useCart();

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <div className="container mx-auto px-4 py-10 flex-1 max-w-4xl">
        <h1 className="text-3xl font-extrabold mb-6">سلة المشتريات</h1>
        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-16 text-center">
            <ShoppingBag className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <div className="text-muted-foreground mb-4">السلة فاضية</div>
            <Link to="/products" className="inline-block rounded-xl bg-gradient-gold px-5 py-2.5 text-sm font-bold text-primary-foreground">
              تسوق دلوقتي
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-[1fr_320px] gap-6">
            <div className="space-y-3">
              {items.map((it) => (
                <CartRow key={it.id} item={it} onRemove={remove} onQty={setQty} />
              ))}
            </div>
            <aside className="rounded-2xl border border-border bg-card p-5 h-fit sticky top-20">
              <h3 className="font-bold mb-4">ملخص الطلب</h3>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-muted-foreground">الإجمالي</span>
                <span className="font-bold">{total.toFixed(2)} ج.م</span>
              </div>
              <div className="flex justify-between text-sm mb-4">
                <span className="text-muted-foreground">الشحن</span>
                <span className="text-emerald-400 font-semibold">يحدد عند الاستلام</span>
              </div>
              <div className="border-t border-border pt-3 flex justify-between text-base font-extrabold">
                <span>المجموع</span>
                <span className="text-gradient-gold">{total.toFixed(2)} ج.م</span>
              </div>
              <Link
                to="/checkout"
                className="mt-4 block text-center rounded-xl bg-gradient-gold py-3 text-sm font-bold text-primary-foreground shadow-gold"
              >
                إتمام الطلب
              </Link>
            </aside>
          </div>
        )}
      </div>
      <SiteFooter />
    </div>
  );
}