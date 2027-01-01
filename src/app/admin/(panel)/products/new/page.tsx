import { ProductForm } from "@/components/product-form";
import { getStore } from "@/lib/store";

export default async function NewProductPage() {
  const store = await getStore();
  return (
    <section>
      <h1 className="font-display text-5xl uppercase leading-none">New piece</h1>
      <div className="mt-8">
        <ProductForm drops={store.drops} />
      </div>
    </section>
  );
}
