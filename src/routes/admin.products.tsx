import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Plus, Pencil, Trash2, Upload, X } from "lucide-react";
import { AdminShell } from "@/components/admin-shell";
import { supabase } from "@/integrations/supabase/client";
import { useProductImage } from "@/lib/product-image";
import { toast } from "sonner";
import type { Product } from "@/components/product-card";

export const Route = createFileRoute("/admin/products")({
  head: () => ({ meta: [{ title: "إدارة المنتجات - Iron Man Admin" }] }),
  component: AdminProducts,
});

type Editing = {
  id?: string;
  name: string;
  description: string;
  price: string;
  category: string;
  stock: string;
  is_active: boolean;
  image_url: string | null;
};

const emptyEditing: Editing = {
  name: "",
  description: "",
  price: "",
  category: "",
  stock: "10",
  is_active: true,
  image_url: null,
};

function ProductImage({ path }: { path: string | null }) {
  const url = useProductImage(path);
  if (!url) return <div className="h-14 w-14 rounded-md bg-secondary" />;
  return <img src={url} alt="" className="h-14 w-14 rounded-md object-cover" />;
}

function AdminProducts() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<Editing | null>(null);
  const [uploading, setUploading] = useState(false);

  const { data: products = [] } = useQuery<Product[]>({
    queryKey: ["admin-products"],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  async function handleImageUpload(file: File) {
    setUploading(true);
    try {
      const ext = file.name.split(".").pop();
      const path = `${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from("product-images").upload(path, file, {
        cacheControl: "3600",
      });
      if (error) throw error;
      setEditing((e) => (e ? { ...e, image_url: path } : e));
      toast.success("تم رفع الصورة");
    } catch (err: any) {
      toast.error(err.message ?? "فشل الرفع");
    } finally {
      setUploading(false);
    }
  }

  async function handleSave() {
    if (!editing) return;
    if (!editing.name.trim() || !editing.price) {
      toast.error("الاسم والسعر مطلوبين");
      return;
    }
    const payload = {
      name: editing.name.trim(),
      description: editing.description.trim() || null,
      price: Number(editing.price),
      category: editing.category.trim() || null,
      stock: Number(editing.stock) || 0,
      is_active: editing.is_active,
      image_url: editing.image_url,
    };
    const op = editing.id
      ? supabase.from("products").update(payload).eq("id", editing.id)
      : supabase.from("products").insert(payload);
    const { error } = await op;
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(editing.id ? "تم الحفظ" : "تمت الإضافة");
    setEditing(null);
    qc.invalidateQueries({ queryKey: ["admin-products"] });
    qc.invalidateQueries({ queryKey: ["products"] });
    qc.invalidateQueries({ queryKey: ["best-sellers"] });
  }

  async function handleDelete(id: string) {
    if (!confirm("متأكد من حذف هذا المنتج؟")) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("تم الحذف");
    qc.invalidateQueries({ queryKey: ["admin-products"] });
    qc.invalidateQueries({ queryKey: ["products"] });
  }

  return (
    <AdminShell>
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 sm:mb-8">
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-extrabold">المنتجات</h1>
            <p className="text-sm text-muted-foreground">إضافة وتعديل وحذف منتجات المتجر</p>
          </div>
          <button
            onClick={() => setEditing({ ...emptyEditing })}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-gradient-gold px-4 py-2.5 text-sm font-bold text-primary-foreground shadow-gold"
          >
            <Plus className="h-4 w-4" /> منتج جديد
          </button>
        </div>

        <div className="rounded-2xl border border-border bg-card overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-secondary/50 text-right">
              <tr>
                <th className="p-3 font-semibold">الصورة</th>
                <th className="p-3 font-semibold">الاسم</th>
                <th className="p-3 font-semibold">السعر</th>
                <th className="p-3 font-semibold">المخزون</th>
                <th className="p-3 font-semibold">المبيعات</th>
                <th className="p-3 font-semibold">الحالة</th>
                <th className="p-3 font-semibold"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {products.length === 0 && (
                <tr><td colSpan={7} className="p-10 text-center text-muted-foreground">مفيش منتجات. ابدأ بإضافة منتج جديد.</td></tr>
              )}
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="p-3"><ProductImage path={p.image_url} /></td>
                  <td className="p-3 font-semibold">{p.name}</td>
                  <td className="p-3 font-bold text-primary">{p.price} ج.م</td>
                  <td className="p-3">{p.stock}</td>
                  <td className="p-3">{p.sales_count}</td>
                  <td className="p-3">
                    <span className={`text-xs px-2 py-1 rounded-full ${p.is_active ? "bg-emerald-500/15 text-emerald-400" : "bg-muted text-muted-foreground"}`}>
                      {p.is_active ? "نشط" : "متوقف"}
                    </span>
                  </td>
                  <td className="p-3">
                    <div className="flex gap-1 justify-end">
                      <button
                        onClick={() => setEditing({
                          id: p.id,
                          name: p.name,
                          description: p.description ?? "",
                          price: String(p.price),
                          category: p.category ?? "",
                          stock: String(p.stock),
                          is_active: p.is_active ?? true,
                          image_url: p.image_url,
                        })}
                        className="p-2 hover:bg-secondary rounded-md"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button onClick={() => handleDelete(p.id)} className="p-2 hover:bg-destructive/15 text-destructive rounded-md">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm grid place-items-center p-4 animate-fade-in" onClick={() => setEditing(null)}>
          <div className="w-full max-w-lg max-h-[90vh] overflow-auto rounded-2xl border border-border bg-card p-6 animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-extrabold">{editing.id ? "تعديل منتج" : "منتج جديد"}</h2>
              <button onClick={() => setEditing(null)} className="p-2 hover:bg-secondary rounded-md"><X className="h-4 w-4" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-1.5">صورة المنتج</label>
                <div className="flex items-center gap-3">
                  {editing.image_url ? (
                    <ProductImage path={editing.image_url} />
                  ) : (
                    <div className="h-14 w-14 rounded-md bg-secondary grid place-items-center text-muted-foreground"><Upload className="h-5 w-5" /></div>
                  )}
                  <label className="cursor-pointer rounded-lg border border-border px-3 py-2 text-xs font-semibold hover:border-primary">
                    {uploading ? "جارٍ الرفع..." : "اختر صورة"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0])}
                    />
                  </label>
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1.5">اسم المنتج</label>
                <input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 outline-none focus:border-primary" />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1.5">الوصف</label>
                <textarea value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} rows={4} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 outline-none focus:border-primary" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-semibold mb-1.5">السعر (ج.م)</label>
                  <input type="number" step="0.01" value={editing.price} onChange={(e) => setEditing({ ...editing, price: e.target.value })} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 outline-none focus:border-primary" />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1.5">المخزون</label>
                  <input type="number" value={editing.stock} onChange={(e) => setEditing({ ...editing, stock: e.target.value })} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 outline-none focus:border-primary" />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1.5">الفئة</label>
                  <input value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })} placeholder="بروتين، كرياتين..." className="w-full rounded-lg border border-border bg-background px-3 py-2.5 outline-none focus:border-primary" />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={editing.is_active} onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })} />
                نشط (يظهر على الموقع)
              </label>
            </div>
            <div className="mt-6 flex gap-2 justify-end">
              <button onClick={() => setEditing(null)} className="rounded-lg border border-border px-4 py-2 text-sm">إلغاء</button>
              <button onClick={handleSave} className="rounded-lg bg-gradient-gold px-4 py-2 text-sm font-bold text-primary-foreground shadow-gold">
                حفظ
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}