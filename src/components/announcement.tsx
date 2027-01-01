import { brand } from "@/lib/brand";

export async function Announcement() {
  return (
    <a
      href={brand.catalogUrl}
      target="_blank"
      rel="noreferrer"
      className="flex h-9 items-center justify-center border-b border-line px-4 text-center text-[11px] tracking-[0.22em] uppercase"
    >
      View the catalog on WhatsApp
    </a>
  );
}
