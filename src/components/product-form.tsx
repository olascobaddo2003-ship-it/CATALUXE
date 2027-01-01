"use client";

import Image from "next/image";
import { useActionState, useState } from "react";
import {
  CATEGORIES,
  PLATE_KINDS,
  SIZES,
  SWATCHES,
  type ActionState,
  type Drop,
  type Product,
} from "@/lib/types";
import { saveProduct } from "@/app/admin/(panel)/actions";

const field = "mt-2 h-12 w-full border border-line bg-transparent px-3 text-sm outline-none focus:border-ink";
const label = "block text-[11px] uppercase tracking-[0.18em] text-mute";

export function ProductForm({ product, drops }: { product?: Product; drops: Drop[] }) {
  const [state, action, pending] = useActionState(saveProduct, null as ActionState);
  const [plate, setPlate] = useState({
    swatch: product?.plate.swatch ?? SWATCHES[0].swatch,
    ink: product?.plate.ink ?? SWATCHES[0].ink,
  });
  const swatches = SWATCHES.some((item) => item.swatch === plate.swatch && item.ink === plate.ink)
    ? SWATCHES
    : [{ ...SWATCHES[0], swatch: plate.swatch, ink: plate.ink }, ...SWATCHES];

  return (
    <form action={action} className="grid max-w-3xl gap-8">
      {product ? <input type="hidden" name="id" value={product.id} /> : null}
      <input type="hidden" name="swatch" value={plate.swatch} />
      <input type="hidden" name="ink" value={plate.ink} />
      {state && !state.ok ? (
        <p role="alert" className="border border-heat px-4 py-3 text-sm">
          {state.error}
        </p>
      ) : null}

      <label className={label}>
        Photos
        <input name="images" type="file" accept="image/jpeg,image/png,image/webp" multiple className="mt-2 block w-full text-sm" />
        <span className="mt-2 block text-xs normal-case tracking-normal text-mute">
          JPG, PNG, or WebP. Up to 6. Until you add photos, the colour plate below is what shoppers see.
        </span>
      </label>

      {product?.images.length ? (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
          {product.images.map((url) => (
            <label key={url} className="text-[10px] uppercase tracking-[0.12em] text-mute">
              <span className="relative block aspect-[4/5] w-full">
                <Image src={url} alt="" fill sizes="120px" className="object-cover" />
              </span>
              <input type="hidden" name="keep" value={url} />
              <span className="mt-2 flex items-center gap-1">
                <input type="checkbox" name="remove" value={url} /> Remove
              </span>
            </label>
          ))}
        </div>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <label className={label}>
          Name
          <input name="name" required defaultValue={product?.name} className={field} />
        </label>
        <label className={label}>
          Colour
          <input name="color" required defaultValue={product?.color} placeholder="Ink" className={field} />
        </label>
        <label className={label}>
          Price in naira
          <input name="price" type="number" min={0} required defaultValue={product?.price ?? ""} className={field} />
        </label>
        <label className={label}>
          Category
          <select name="category" defaultValue={product?.category ?? "tops"} className={field}>
            {CATEGORIES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label className={label}>
          Drop
          <select name="dropId" defaultValue={product?.dropId ?? drops.find((drop) => drop.status === "live")?.id} className={field}>
            {drops.map((drop) => (
              <option key={drop.id} value={drop.id}>
                {drop.code} {drop.name}
              </option>
            ))}
          </select>
        </label>
        <label className={label}>
          Status
          <select name="status" defaultValue={product?.status ?? "live"} className={field}>
            <option value="live">Live</option>
            <option value="draft">Draft</option>
          </select>
        </label>
      </div>
      <p className="text-xs text-mute">
        Live pieces show in the shop once their drop is Live or Archive. Draft stays hidden. Upcoming drops stay off the floor until you mark them Live.
      </p>

      <fieldset>
        <legend className={label}>Sizes and stock</legend>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {SIZES.map((size) => {
            const existing = product?.sizes.find((item) => item.size === size);
            return (
              <label key={size} className={label}>
                {size}
                <input
                  name={`stock-${size}`}
                  type="number"
                  min={0}
                  defaultValue={existing ? existing.stock : ""}
                  placeholder="—"
                  className={field}
                />
              </label>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-mute">Leave a size blank to hide it. 0 means offered, but sold out.</p>
      </fieldset>

      <label className={label}>
        Description
        <textarea name="description" rows={4} defaultValue={product?.description} className={`${field} h-auto py-3`} />
      </label>
      <label className={label}>
        Cloth and make
        <input name="details" defaultValue={product?.details} className={field} />
      </label>

      <fieldset>
        <legend className={label}>Plate, if there is no photo yet</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {swatches.map((swatch) => (
            <button
              key={`${swatch.swatch}-${swatch.ink}`}
              type="button"
              aria-label={swatch.swatch}
              onClick={() => setPlate({ swatch: swatch.swatch, ink: swatch.ink })}
              className={`h-10 w-10 border ${plate.swatch === swatch.swatch && plate.ink === swatch.ink ? "border-ink" : "border-transparent"}`}
              style={{ background: swatch.swatch }}
            />
          ))}
        </div>
        <label className={`${label} mt-4 max-w-xs`}>
          Plate shape
          <select name="kind" defaultValue={product?.plate.kind ?? "tee"} className={field}>
            {PLATE_KINDS.map((kind) => (
              <option key={kind} value={kind}>
                {kind}
              </option>
            ))}
          </select>
        </label>
      </fieldset>

      <button
        type="submit"
        disabled={pending}
        className="flex h-12 items-center justify-center bg-ink px-6 text-xs uppercase tracking-[0.2em] text-paper hover:bg-[#322e29] disabled:opacity-60"
      >
        {pending ? "Saving…" : product ? "Save piece" : "Add piece"}
      </button>
    </form>
  );
}
