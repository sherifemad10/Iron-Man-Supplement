import { Link, useRouterState } from "@tanstack/react-router";
import { ShoppingCart, Dumbbell, Menu, X } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/lib/cart";
import logo from "@/assets/logo.png";

export function SiteHeader() {
  const { count } = useCart();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);

  const nav = [
    { to: "/", label: "الرئيسية" },
    { to: "/products", label: "المنتجات" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-gold shadow-gold transition-transform group-hover:scale-110">
            {/* <Dumbbell className="h-5 w-5 text-primary-foreground" /> */}
            <img src={logo} alt="Iron Man" className="h-10 w-10" />
          </div>
          <div className="leading-tight">
            <div className="text-base font-extrabold text-gradient-gold">IRON MAN</div>
            <div className="text-[10px] text-muted-foreground tracking-widest">SUPPLEMENTS</div>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className={`text-sm font-semibold transition-colors hover:text-primary ${pathname === n.to ? "text-primary" : "text-foreground/80"}`}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/cart"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-card hover:border-primary/60 transition-colors"
          >
            <ShoppingCart className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute -top-1.5 -left-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-bold text-primary-foreground">
                {count}
              </span>
            )}
          </Link>
          <button
            className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border"
            onClick={() => setOpen((v) => !v)}
            aria-label="menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="md:hidden border-t border-border bg-card/95 backdrop-blur">
          <nav className="container mx-auto flex flex-col gap-1 px-4 py-3">
            {nav.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-semibold hover:bg-secondary"
              >
                {n.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-border bg-card/50">
      <div className="container mx-auto px-4 py-10 grid gap-8 md:grid-cols-3">
        <div>
          <div className="text-xl font-extrabold text-gradient-gold">IRON MAN</div>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
            متجرك الأول للمكملات الغذائية الأصلية في مصر. جودة عالمية، أسعار مصرية، والدفع عند الاستلام.
          </p>
        </div>
        <div>
          <h4 className="text-sm font-bold mb-3 text-primary">روابط</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><a href="/" className="hover:text-primary">الرئيسية</a></li>
            <li><a href="/products" className="hover:text-primary">المنتجات</a></li>
            <li><a href="/cart" className="hover:text-primary">السلة</a></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-bold mb-3 text-primary">طريقة الدفع</h4>
          <p className="text-sm text-muted-foreground">الدفع كاش عند الاستلام في جميع المحافظات.</p>
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Iron Man Supplements. جميع الحقوق محفوظة.
      </div>
    </footer>
  );
}