import { CartDrawer } from "@/components/cart-drawer";
import { CartProvider } from "@/components/cart-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { WhatsAppWidget } from "@/components/whatsapp-widget";
import { getCatalog } from "@/lib/catalog";

export default async function ShopLayout({ children }: LayoutProps<"/">) {
  const { products } = await getCatalog();
  const hits = products.map((product) => ({
    slug: product.slug,
    name: product.name,
    color: product.color,
    price: product.price,
    image: product.images[0],
  }));

  return (
    <CartProvider>
      <div className="flex min-h-full flex-col bg-paper">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:bg-navy focus:px-3 focus:py-2 focus:text-paper"
        >
          Skip to content
        </a>
        <SiteHeader hits={hits} />
        <main id="main" className="flex-1 pb-24">
          {children}
        </main>
        <SiteFooter />
        <CartDrawer />
        <WhatsAppWidget />
      </div>
    </CartProvider>
  );
}
