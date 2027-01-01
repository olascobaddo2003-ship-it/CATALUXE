import type { Plate, Product, SizeStock, Store } from "./types";

const apparel = (): SizeStock[] =>
  ["S", "M", "L", "XL"].map((size) => ({ size, stock: 4 }));

const oneSize = (): SizeStock[] => [{ size: "OS", stock: 8 }];

const plate = (kind: Plate["kind"], swatch: string, ink = "#1c1917"): Plate => ({
  kind,
  swatch,
  ink,
});

type Item = {
  slug: string;
  name: string;
  color: string;
  price: number;
  category: Product["category"];
  image?: string;
  plate: Plate;
  sizes?: SizeStock[];
};

const items: Item[] = [
  { slug: "think-big-edition-white", name: "Think Big Edition- White", color: "White", price: 29999, category: "tops", image: "/catalog/think-big-white.jpg", plate: plate("tee", "#f4f1ea", "#1c1917") },
  { slug: "think-big-edition-black", name: "Think Big Edition- Black", color: "Black", price: 29999, category: "tops", image: "/catalog/think-big-black.jpg", plate: plate("tee", "#161616", "#f4f1ea") },
  { slug: "ctx-jersey-navy-blue", name: "CTX Jersey Navy Blue", color: "Navy", price: 24999, category: "tops", image: "/catalog/jersey-navy.jpg", plate: plate("tee", "#1d3d66", "#f4f1ea") },
  { slug: "ctx-jersey-black", name: "CTX Jersey Black", color: "Black", price: 24999, category: "tops", image: "/catalog/jersey-black.jpg", plate: plate("tee", "#161616", "#f4f1ea") },
  { slug: "ctx-jersey-pink", name: "CTX Jersey Pink", color: "Pink", price: 24999, category: "tops", image: "/catalog/jersey-pink.jpg", plate: plate("tee", "#e85aa0", "#1c1917") },
  { slug: "ctx-long-sleeve", name: "CTX Long Sleeve", color: "Black", price: 35000, category: "tops", image: "/catalog/long-sleeve.jpg", plate: plate("tee", "#161616", "#f4f1ea") },
  { slug: "ctx-zip-up-shirt", name: "CTX Zip up Shirt", color: "Sand", price: 45000, category: "tops", image: "/catalog/zip-sand.jpg", plate: plate("overshirt", "#c4b49a") },
  { slug: "ctx-zip-up-shirts", name: "CTX Zip up Shirts", color: "Black", price: 45000, category: "tops", image: "/catalog/zip-black.jpg", plate: plate("overshirt", "#161616", "#f4f1ea") },
  { slug: "cataluxe-edition-black", name: "CATALUXE Edition- Black", color: "Black", price: 49999, category: "tops", image: "/catalog/edition-black.jpg", plate: plate("tee", "#161616", "#f4f1ea") },
  { slug: "ctx-tank-tops", name: "CTX Tank Tops", color: "Black / Stone", price: 35000, category: "tops", image: "/catalog/tanks.jpg", plate: plate("tank", "#d7d1c6") },
  { slug: "ctx-sleeveless-top", name: "CTX Sleeveless Top", color: "Brown / Black / Grey", price: 45000, category: "tops", image: "/catalog/sleeveless.jpg", plate: plate("tank", "#8a8478") },
  { slug: "ctx-pleated-set", name: "CTX Pleated Set", color: "Brown", price: 59999, category: "outerwear", image: "/catalog/pleated-set.jpg", plate: plate("trouser", "#6b4a32", "#f4f1ea") },
  { slug: "cataluxe-premium-tracksuit", name: "CATALUXE Premium Tracksuit", color: "Grey / Olive / Brown / Black", price: 85000, category: "outerwear", image: "/catalog/tracksuit.jpg", plate: plate("hoodie", "#8a8478") },
  { slug: "sweat-pant", name: "Sweat Pant", color: "Black", price: 25000, category: "bottoms", image: "/catalog/sweat-pant.jpg", plate: plate("trouser", "#161616", "#f4f1ea") },
  { slug: "ctx-snapback-light-blue", name: "CTX SnapBack", color: "Light blue", price: 14999, category: "accessories", image: "/catalog/snap-blue.jpg", plate: plate("cap", "#7ec8e3"), sizes: oneSize() },
  { slug: "ctx-snapback-yellow", name: "CTX SnapBack", color: "Yellow", price: 14999, category: "accessories", image: "/catalog/snap-yellow.jpg", plate: plate("cap", "#e2c044"), sizes: oneSize() },
  { slug: "ctx-snapback-red", name: "CTX SnapBack", color: "Red", price: 14999, category: "accessories", image: "/catalog/snap-red.jpg", plate: plate("cap", "#c5362b", "#f4f1ea"), sizes: oneSize() },
  { slug: "ctx-snapback-navy", name: "CTX SnapBack", color: "Navy", price: 14999, category: "accessories", image: "/catalog/snap-navy.jpg", plate: plate("cap", "#1a2744", "#f4f1ea"), sizes: oneSize() },
  { slug: "cataluxe-crew-socks-white", name: "CATALUXE Crew Socks", color: "White", price: 15000, category: "accessories", image: "/catalog/socks-white.jpg", plate: plate("short", "#f4f1ea"), sizes: oneSize() },
  { slug: "cataluxe-crew-socks", name: "CATALUXE Crew Socks", color: "Black", price: 9999, category: "accessories", image: "/catalog/socks-black.jpg", plate: plate("short", "#161616", "#f4f1ea"), sizes: oneSize() },
  { slug: "cataluxe-luxury-tee-white", name: "CATALUXE Luxury Tee White", color: "White", price: 49000, category: "tops", image: "/catalog/luxury-white.jpg", plate: plate("tee", "#f4f1ea") },
  { slug: "cataluxe-luxury-tee", name: "CATALUXE Luxury Tee", color: "Brown", price: 49000, category: "tops", image: "/catalog/luxury-brown.jpg", plate: plate("tee", "#6b4a32", "#f4f1ea") },
  { slug: "cataluxe-luxury-tee-black", name: "CATALUXE Luxury Tee Black", color: "Black", price: 49000, category: "tops", image: "/catalog/luxury-black.jpg", plate: plate("tee", "#161616", "#f4f1ea") },
  { slug: "clx-acid-wash", name: "CLX Acid Wash", color: "Washed", price: 49999, category: "tops", image: "/catalog/acid-wash.jpg", plate: plate("tee", "#8a8478") },
  { slug: "clx-cargo-pant", name: "CLX Cargo Pant", color: "Black", price: 25000, category: "bottoms", image: "/catalog/cargo.jpg", plate: plate("cargo", "#161616", "#f4f1ea") },
  { slug: "jorts-by-cataluxe", name: "Jorts By CATALUXE", color: "Black", price: 29999, category: "bottoms", image: "/catalog/jorts.jpg", plate: plate("short", "#161616", "#f4f1ea") },
  { slug: "cataluxe-boxy-tees", name: "CATALUXE Boxy Tees", color: "White", price: 39999, category: "tops", image: "/catalog/boxy-tees.jpg", plate: plate("tee", "#f7f4ef") },
  { slug: "cataluxe-castro-cap", name: "CATALUXE Castro Cap", color: "Navy / Stone / Black", price: 29999, category: "accessories", image: "/catalog/castro-cap.jpg", plate: plate("cap", "#1d3d66", "#f4f1ea"), sizes: oneSize() },
];

export function createSeed(): Store {
  const products: Product[] = items.map((item, index) => ({
    id: `p-${item.slug}`,
    slug: item.slug,
    name: item.name,
    color: item.color,
    description: `${item.name}. ${item.color}.`,
    details: "From the Cataluxe WhatsApp catalog. Confirm the size when you order.",
    price: item.price,
    category: item.category,
    dropId: "d-house",
    images: item.image ? [item.image] : [],
    plate: item.plate,
    sizes: item.sizes ?? apparel(),
    status: "live",
    createdAt: new Date(Date.UTC(2026, 11, 7, 12, 0, items.length - index)).toISOString(),
  }));

  return {
    seq: 1000,
    orders: [],
    drops: [
      {
        id: "d-house",
        slug: "the-collection",
        code: "01",
        name: "The Collection",
        story: "The clothes in the Cataluxe WhatsApp catalog.",
        status: "live",
        hero: "/catalog/think-big-white.jpg",
        releasedAt: "2026-12-07",
      },
    ],
    products,
  };
}
