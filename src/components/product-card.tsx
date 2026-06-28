import { Link } from "@tanstack/react-router";
import { ShoppingCart, Flame } from "lucide-react";
import { useProductImage } from "@/lib/product-image";
import { useCart } from "@/lib/cart";
import { toast } from "sonner";

export type Product = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  category: string | null;
  stock: number;
  sales_count: number;
  is_active?: boolean;
};

export function ProductCard({ product, bestSeller = false }: { product: Product; bestSeller?: boolean }) {
  const img = useProductImage(product.image_url);
  const { add } = useCart();

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-all duration-300 hover:border-primary/50 hover:-translate-y-1 hover:shadow-gold">
      {bestSeller && (
        <div className="absolute top-3 right-3 z-10 flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-[11px] font-bold text-accent-foreground shadow-lg">
          <Flame className="h-3 w-3" /> الأكثر مبيعاً
        </div>
      )}
      <Link to="/products/$id" params={{ id: product.id }} className="block aspect-square overflow-hidden bg-gradient-hero">
        {img ? (
          <img
            src={img}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted-foreground text-sm">
            بدون صورة
          </div>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-4">
        {product.category && (
          <div className="text-[11px] tracking-wider text-primary/80 font-semibold mb-1">{product.category}</div>
        )}
        <Link to="/products/$id" params={{ id: product.id }}>
          <h3 className="font-bold text-base leading-snug line-clamp-2 hover:text-primary transition-colors">{product.name}</h3>
        </Link>
        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="text-lg font-extrabold text-gradient-gold">{product.price} ج.م</div>
          <button
            onClick={() => {
              add({ id: product.id, name: product.name, price: Number(product.price), image_url: product.image_url });
              toast.success("تمت الإضافة للسلة");
            }}
            disabled={product.stock <= 0}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-gold px-3 py-2 text-xs font-bold text-primary-foreground shadow-gold transition hover:scale-105 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            أضف
          </button>
        </div>
        {product.stock <= 0 && <div className="mt-2 text-xs text-destructive font-semibold">نفذ من المخزون</div>}
      </div>
    </div>
  );
}