import emailjs from "@emailjs/browser";

// EmailJS config — Public Key is safe to expose client-side
const SERVICE_ID = "service_7ew2iqn";
const TEMPLATE_ID = "template_wbr9jsv";
const PUBLIC_KEY = "Yn92HRtBmHgQuFAQT";
const ADMIN_EMAIL = "powderironman@gmail.com";

export type OrderEmailParams = {
  orderId: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  notes?: string | null;
  total: number;
  items: { name: string; quantity: number; price: number }[];
};

export async function sendOrderEmail(p: OrderEmailParams) {
  const productName = p.items
    .map((i) => `${i.name} × ${i.quantity} (${(i.price * i.quantity).toFixed(2)} ج.م)`)
    .join("، ");

  const templateParams = {
    to_email: ADMIN_EMAIL,
    customerName: p.customerName,
    customerPhone: p.customerPhone,
    customerAddress: p.customerAddress,
    "prodect name": productName,
    prodect_name: productName,
    productName: productName,
    order_id: p.orderId.slice(0, 8),
    notes: p.notes || "—",
    total: `${p.total.toFixed(2)} ج.م`,
    order_date: new Date().toLocaleString("ar-EG"),
  };

  return emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams, { publicKey: PUBLIC_KEY });
}