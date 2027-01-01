import { notFound } from "next/navigation";
import { ProductForm } from "@/components/product-form";
import { getStore } from "@/lib/store";

export default async function EditProductPage({ params }: PageProps<"/admin/products/[id]">) {
  const { id } = await params;
  const store = await getStore();
  const product = store.products.find((item) => item.id === id);
  if (!product) notFound();
  return (
    <section>
      <h1 className="font-display text-5xl uppercase leading-none">Edit {product.name}</h1>
      <div className="mt-8">
        <ProductForm product={product} drops={store.drops} />
      </div>
    </section>
  );
}
