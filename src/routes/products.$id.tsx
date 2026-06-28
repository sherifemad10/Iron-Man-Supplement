import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Minus, Plus, ShoppingCart, ArrowRight } from "lucide-react";
import { SiteHeader, SiteFooter } from "@/components/site-header";
import { supabase } from "@/integrations/supabase/client";
import { useProductImage } from "@/lib/product-image";
import { useCart } from "@/lib/cart";
import { toast } from "sonner";
import type { Product } from "@/components/product-card";

export const Route = createFileRoute("/products/$id")({
  component: ProductDetail,
  errorComponent: ({ reset }) => (
    <div className="min-h-screen flex items-center justify-center">
      <button onClick={reset} className="rounded-md bg-primary px-4 py-2 text-primary-foreground">إعادة المحاولة</button>
    </div>
  ),
  notFoundComponent: () => (
    <div className="min-h-screen flex items-center justify-center">
      <div>المنتج غير موجود. <Link to="/products" className="text-primary">رجوع</Link></div>
    </div>
  ),
});

function ProductDetail() {
  const { id } = Route.useParams();
  const router = useRouter();
  const { add } = useCart();
  const [qty, setQty] = useState(1);

  const { data: product, isLoading } = useQuery<Product | null>({
    queryKey: ["product", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const img = useProductImage(product?.image_url ?? null);

  if (isLoading) return <div className="min-h-screen flex items-center justify-center">جارٍ التحميل...</div>;
  if (!product) return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold">المنتج غير موجود</h2>
        <Link to="/products" className="mt-4 inline-block text-primary">رجوع للمنتجات</Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <div className="container mx-auto px-4 py-10 flex-1">
        <Link to="/products" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary mb-6">
          <ArrowRight className="h-4 w-4" /> رجوع للمنتجات
        </Link>
        <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
          <div className="aspect-square overflow-hidden rounded-2xl border border-border bg-gradient-hero">
            {img ? (
              <img src={img} alt={product.name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-muted-foreground">بدون صورة</div>
            )}
          </div>
          <div className="flex flex-col">
            {product.category && (
              <div className="text-xs tracking-widest text-primary font-bold mb-2">{product.category}</div>
            )}
            <h1 className="text-3xl md:text-4xl font-extrabold">{product.name}</h1>
            <div className="mt-4 text-4xl font-black text-gradient-gold">{product.price} ج.م</div>
            <p className="mt-6 text-muted-foreground leading-loose whitespace-pre-line">{product.description}</p>

            <div className="mt-8 flex items-center gap-4">
              <div className="flex items-center rounded-xl border border-border bg-card">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="h-11 w-11 grid place-items-center hover:bg-secondary">
                  <Minus className="h-4 w-4" />
                </button>
                <div className="w-12 text-center font-bold">{qty}</div>
                <button onClick={() => setQty((q) => q + 1)} className="h-11 w-11 grid place-items-center hover:bg-secondary">
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <button
                onClick={() => {
                  add({ id: product.id, name: product.name, price: Number(product.price), image_url: product.image_url }, qty);
                  toast.success("تمت الإضافة للسلة");
                }}
                disabled={product.stock <= 0}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-gold py-3 text-sm font-bold text-primary-foreground shadow-gold transition hover:scale-[1.02] disabled:opacity-40"
              >
                <ShoppingCart className="h-4 w-4" /> أضف للسلة
              </button>
            </div>
            <button
              onClick={() => {
                add({ id: product.id, name: product.name, price: Number(product.price), image_url: product.image_url }, qty);
                router.navigate({ to: "/checkout" });
              }}
              disabled={product.stock <= 0}
              className="mt-3 rounded-xl border border-primary/60 py-3 text-sm font-bold text-primary hover:bg-primary/10 disabled:opacity-40"
            >
              اشترِ الآن
            </button>

            <div className="mt-6 text-sm text-muted-foreground">
              {product.stock > 0 ? (
                <span className="text-emerald-400">✓ متوفر في المخزون</span>
              ) : (
                <span className="text-destructive">نفذ من المخزون</span>
              )}
            </div>
          </div>
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}