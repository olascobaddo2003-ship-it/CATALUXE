export const CATEGORIES = [
  { id: "outerwear", label: "Outerwear" },
  { id: "tops", label: "Tops" },
  { id: "bottoms", label: "Bottoms" },
  { id: "accessories", label: "Accessories" },
] as const;

export type Category = (typeof CATEGORIES)[number]["id"];

export const SIZES = ["XS", "S", "M", "L", "XL", "XXL", "OS"] as const;
export type Size = (typeof SIZES)[number];

export const PLATE_KINDS = [
  "hoodie",
  "overshirt",
  "cargo",
  "tank",
  "cap",
  "tote",
  "polo",
  "trouser",
  "tee",
  "short",
] as const;

export type PlateKind = (typeof PLATE_KINDS)[number];

export type Plate = {
  kind: PlateKind;
  swatch: string;
  ink: string;
};

export const SWATCHES: Plate[] = [
  { kind: "tee", swatch: "#161616", ink: "#f3efe6" },
  { kind: "tee", swatch: "#f3efe6", ink: "#161616" },
  { kind: "tee", swatch: "#8a8478", ink: "#161616" },
  { kind: "tee", swatch: "#1f3a34", ink: "#f3efe6" },
  { kind: "tee", swatch: "#ff3b1f", ink: "#161616" },
  { kind: "tee", swatch: "#c4b49a", ink: "#161616" },
  { kind: "tee", swatch: "#2c2420", ink: "#f3efe6" },
  { kind: "tee", swatch: "#d7d1c6", ink: "#161616" },
];

export type SizeStock = {
  size: string;
  stock: number;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  color: string;
  description: string;
  details: string;
  price: number;
  enquire?: boolean;
  category: Category;
  dropId: string;
  images: string[];
  plate: Plate;
  sizes: SizeStock[];
  status: "live" | "draft";
  createdAt: string;
};

export type Drop = {
  id: string;
  slug: string;
  code: string;
  name: string;
  story: string;
  status: "upcoming" | "live" | "archived";
  hero: string;
  releasedAt: string;
};

export type OrderItem = {
  productId: string;
  name: string;
  color: string;
  size: string;
  qty: number;
  price: number;
};

export type PaymentMethod = "pod" | "transfer" | "paystack";
export type PaymentStatus = "pending" | "paid" | "failed";

export type Order = {
  id: string;
  number: string;
  createdAt: string;
  status: "placed" | "confirmed" | "shipped" | "delivered" | "cancelled";
  payment: PaymentMethod;
  paymentStatus?: PaymentStatus;
  paystackReference?: string;
  paystackReferences?: string[];
  paidAt?: string;
  stockReleased?: boolean;
  customer: {
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    notes: string;
  };
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
};

export type Store = {
  drops: Drop[];
  products: Product[];
  orders: Order[];
  seq: number;
};

export type ActionState =
  | { ok: true; id?: string; redirect?: string }
  | { ok: false; error: string }
  | null;
