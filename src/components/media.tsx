import Image from "next/image";
import { PlateArt } from "./plate";
import type { Plate } from "@/lib/types";

export function ProductMedia({
  images,
  plate,
  alt,
  active = 0,
  sizes = "(min-width: 1024px) 25vw, 50vw",
}: {
  images: string[];
  plate: Plate;
  alt: string;
  active?: number;
  sizes?: string;
}) {
  const src = images[active];
  if (!src) return <PlateArt plate={plate} label={alt} />;
  return (
    <div className="relative h-full w-full">
      <Image src={src} alt={alt} fill sizes={sizes} className="object-contain" />
    </div>
  );
}
