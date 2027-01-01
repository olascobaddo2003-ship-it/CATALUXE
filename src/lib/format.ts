export const FREE_SHIPPING_OVER = 150_000;

export function formatMoney(naira: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(naira);
}

export function shippingFee(subtotal: number, state: string) {
  if (subtotal <= 0) return 0;
  if (subtotal >= FREE_SHIPPING_OVER) return 0;
  return state === "Lagos" ? 3_500 : 6_500;
}

export function stockOf(sizes: { stock: number }[]) {
  return sizes.reduce((sum, size) => sum + size.stock, 0);
}

export function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 60);
  return slug || "piece";
}
