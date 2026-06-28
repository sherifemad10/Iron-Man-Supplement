import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Search } from "lucide-react";
import { SiteHeader, SiteFooter } from "@/components/site-header";
import { ProductCard, type Product } from "@/components/product-card";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/products/")({
  head: () => ({
    meta: [
      { title: "كل المنتجات - Iron Man Supplements" },
      { name: "description", content: "تصفح جميع المكملات الغذائية المتاحة في متجر Iron Man" },
    ],
  }),
  component: ProductsPage,
});

function ProductsPage() {
  const [q, setQ] = useState("");
  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["products"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const filtered = products.filter((p) =>
    [p.name, p.description, p.category].some((f) => f?.toLowerCase().includes(q.toLowerCase()))
  );

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <div className="container mx-auto px-4 py-10 flex-1">
        <h1 className="text-3xl md:text-4xl font-extrabold mb-2">كل المنتجات</h1>
        <p className="text-muted-foreground mb-6">اختار اللي يناسبك من تشكيلتنا الكاملة</p>

        <div className="relative max-w-md mb-8">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="ابحث عن منتج..."
            className="w-full rounded-xl border border-border bg-card pr-10 pl-4 py-3 text-sm outline-none focus:border-primary"
          />
        </div>

        {isLoading ? (
          <div className="text-center py-20 text-muted-foreground">جارٍ التحميل...</div>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-16 text-center text-muted-foreground">
            مفيش منتجات متاحة دلوقتي.
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} bestSeller={p.sales_count >= 5} />
            ))}
          </div>
        )}
      </div>
      <SiteFooter />
    </div>
  );
}
