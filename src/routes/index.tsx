import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Truck, ShieldCheck, Award, Flame } from "lucide-react";
import { SiteHeader, SiteFooter } from "@/components/site-header";
import { ProductCard, type Product } from "@/components/product-card";
import { supabase } from "@/integrations/supabase/client";
import heroBg from "@/assets/hero-bg.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Iron Man Supplements - مكملات غذائية أصلية" },
      { name: "description", content: "متجر Iron Man لبيع المكملات الغذائية للجيم في مصر. بروتين، كرياتين، أحماض أمينية. الدفع عند الاستلام." },
    ],
  }),
  component: Index,
});

function Index() {
  const { data: bestSellers = [] } = useQuery<Product[]>({
    queryKey: ["best-sellers"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("is_active", true)
        .order("sales_count", { ascending: false })
        .limit(8);
      if (error) throw error;
      return data ?? [];
    },
  });

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-40"
          style={{ backgroundImage: `url(${heroBg})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-l from-background via-background/85 to-background/40" />
        <div className="relative container mx-auto px-4 py-20 md:py-32">
          <div className="max-w-2xl animate-fade-in">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-bold text-primary mb-6">
              <Flame className="h-3.5 w-3.5" /> منتجات أصلية 100%
            </div>
            <h1 className="text-4xl md:text-6xl font-black leading-tight">
              قوة <span className="text-gradient-gold">حقيقية</span><br />
              تبدأ بمكملات أصلية
            </h1>
            <p className="mt-5 text-base md:text-lg text-muted-foreground leading-relaxed">
              أفضل المكملات الغذائية العالمية بأسعار مصرية. بروتين، كرياتين، أحماض أمينية، فيتامينات — كل اللي محتاجه عشان تكسر أرقامك في الجيم.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-gold px-6 py-3.5 text-sm font-bold text-primary-foreground shadow-gold transition hover:scale-105"
              >
                تسوق دلوقتي <ArrowLeft className="h-4 w-4" />
              </Link>
              <a
                href="#best-sellers"
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-card/50 px-6 py-3.5 text-sm font-bold text-foreground hover:border-primary/60"
              >
                الأكثر مبيعاً
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="container mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { icon: Truck, title: "شحن لجميع المحافظات", desc: "توصيل سريع لباب البيت" },
          { icon: ShieldCheck, title: "دفع عند الاستلام", desc: "ادفع لما المنتج يوصلك" },
          { icon: Award, title: "منتجات أصلية", desc: "ضمان الجودة وعلامات تجارية عالمية" },
        ].map((f, i) => (
          <div
            key={i}
            className="flex items-start gap-4 rounded-xl border border-border bg-card p-5 hover:border-primary/40 transition-colors"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <f.icon className="h-5 w-5" />
            </div>
            <div>
              <div className="font-bold">{f.title}</div>
              <div className="text-sm text-muted-foreground mt-0.5">{f.desc}</div>
            </div>
          </div>
        ))}
      </section>

      {/* BEST SELLERS */}
      <section id="best-sellers" className="container mx-auto px-4 py-10">
        <div className="flex items-end justify-between mb-6">
          <div>
            <div className="text-xs text-primary font-bold tracking-widest mb-2">TOP PICKS</div>
            <h2 className="text-3xl md:text-4xl font-extrabold">الأكثر مبيعاً</h2>
          </div>
          <Link to="/products" className="text-sm font-semibold text-primary hover:underline">
            عرض الكل ←
          </Link>
        </div>
        {bestSellers.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">
            لسه مفيش منتجات. لما الأدمن يضيف منتجات هتظهر هنا.
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {bestSellers.map((p) => (
              <ProductCard key={p.id} product={p} bestSeller={p.sales_count > 0} />
            ))}
          </div>
        )}
      </section>

      <SiteFooter />
    </div>
  );
}
