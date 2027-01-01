import { DropForm } from "@/components/drop-form";
import { getStore } from "@/lib/store";

export default async function DropsAdminPage() {
  const store = await getStore();
  const drops = [...store.drops].sort((a, b) => b.code.localeCompare(a.code));
  return (
    <section>
      <h1 className="font-display text-5xl uppercase leading-none">Drops</h1>
      <p className="mt-3 max-w-xl text-sm text-mute">
        Only one drop should be Live. That&apos;s the one on the homepage. Archive keeps old pieces on sale. Upcoming stays hidden.
      </p>
      <div className="mt-8 max-w-3xl">
        <DropForm />
      </div>
      <div className="mt-10 grid max-w-3xl gap-6">
        {drops.map((drop) => (
          <div key={drop.id}>
            <p className="mb-3 text-xs uppercase tracking-[0.16em] text-mute">
              Issue {drop.code} · {drop.status}
            </p>
            <DropForm drop={drop} />
          </div>
        ))}
      </div>
    </section>
  );
}
