"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { removeUploads, saveImages } from "@/lib/images";
import { slugify } from "@/lib/format";
import { updateStore } from "@/lib/store";
import {
  CATEGORIES,
  PLATE_KINDS,
  SIZES,
  type ActionState,
  type Category,
  type Drop,
  type Order,
  type PlateKind,
  type Product,
} from "@/lib/types";

async function guard(): Promise<ActionState | null> {
  if (await isAdmin()) return null;
  return { ok: false, error: "Sign in again." };
}

function clean(value: FormDataEntryValue | null, max: number) {
  return String(value ?? "").trim().slice(0, max);
}

function publish() {
  updateTag("catalog");
  revalidatePath("/", "layout");
}

export async function saveProduct(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const denied = await guard();
  if (denied) return denied;

  const id = clean(formData.get("id"), 80);
  const name = clean(formData.get("name"), 80);
  const color = clean(formData.get("color"), 40);
  const description = clean(formData.get("description"), 800);
  const details = clean(formData.get("details"), 240);
  const price = Math.round(Number(formData.get("price")));
  const category = clean(formData.get("category"), 20) as Category;
  const dropId = clean(formData.get("dropId"), 80);
  const status = clean(formData.get("status"), 10);
  const kind = clean(formData.get("kind"), 20) as PlateKind;
  const swatch = clean(formData.get("swatch"), 7);
  const ink = clean(formData.get("ink"), 7);

  if (name.length < 2) return { ok: false, error: "Give the piece a name." };
  if (!color) return { ok: false, error: "Name the colour." };
  if (!Number.isFinite(price) || price < 0 || price > 10_000_000) {
    return { ok: false, error: "Enter the price in naira." };
  }
  if (!CATEGORIES.some((item) => item.id === category)) return { ok: false, error: "Choose a category." };
  if (status !== "live" && status !== "draft") return { ok: false, error: "Choose live or draft." };
  if (!PLATE_KINDS.includes(kind)) return { ok: false, error: "Choose a plate." };
  if (!/^#[0-9a-fA-F]{6}$/.test(swatch) || !/^#[0-9a-fA-F]{6}$/.test(ink)) {
    return { ok: false, error: "Choose a plate colour." };
  }

  const sizes = SIZES.flatMap((size) => {
    const raw = formData.get(`stock-${size}`);
    if (raw === null || String(raw).trim() === "") return [];
    const stock = Math.floor(Number(raw));
    if (!Number.isFinite(stock) || stock < 0 || stock > 999) return [{ size, stock: -1 }];
    return [{ size, stock }];
  });
  if (sizes.some((size) => size.stock < 0)) return { ok: false, error: "Stock has to be a number." };
  if (!sizes.length) return { ok: false, error: "Add at least one size. Use 0 if it's sold out." };

  const files = formData.getAll("images").filter((file): file is File => file instanceof File && file.size > 0);
  let uploaded: string[] = [];
  try {
    uploaded = await saveImages(files);
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Could not save the photos." };
  }

  const keep = formData.getAll("keep").map(String);
  const removed = new Set(formData.getAll("remove").map(String));
  let missing = false;
  let dropped: string[] = [];

  await updateStore((store) => {
    if (!store.drops.some((drop) => drop.id === dropId)) {
      missing = true;
      return;
    }
    const current = id ? store.products.find((product) => product.id === id) : undefined;
    if (id && !current) {
      missing = true;
      return;
    }
    const kept = (current?.images ?? keep).filter((url) => keep.includes(url) && !removed.has(url));
    const images = [...kept, ...uploaded].slice(0, 6);
    const base = slugify(name);
    let slug = current?.slug ?? base;
    if (!current) {
      let n = 2;
      while (store.products.some((product) => product.slug === slug)) slug = `${base}-${n++}`;
    }
    const next: Product = {
      id: current?.id ?? crypto.randomUUID(),
      slug,
      name,
      color,
      description,
      details,
      price,
      category,
      dropId,
      images,
      plate: { kind, swatch, ink },
      sizes,
      status,
      createdAt: current?.createdAt ?? new Date().toISOString(),
      enquire: Boolean(current?.enquire) && price === 0,
    };
    if (current) {
      const index = store.products.findIndex((product) => product.id === current.id);
      store.products[index] = next;
      dropped = current.images.filter((url) => !images.includes(url));
    } else {
      store.products.unshift(next);
    }
  });

  if (missing) {
    await removeUploads(uploaded);
    return { ok: false, error: "That drop or piece is missing." };
  }

  await removeUploads(dropped);
  publish();
  redirect("/admin/products");
}

export async function deleteProduct(formData: FormData) {
  if (!(await isAdmin())) redirect("/admin/login");
  const id = clean(formData.get("id"), 80);
  let images: string[] = [];
  await updateStore((store) => {
    const product = store.products.find((item) => item.id === id);
    images = product?.images ?? [];
    store.products = store.products.filter((item) => item.id !== id);
  });
  await removeUploads(images);
  publish();
}

export async function saveDrop(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const denied = await guard();
  if (denied) return denied;
  const id = clean(formData.get("id"), 80);
  const code = clean(formData.get("code"), 8);
  const name = clean(formData.get("name"), 40);
  const story = clean(formData.get("story"), 400);
  const status = clean(formData.get("status"), 12) as Drop["status"];
  if (!/^\d{2}$/.test(code)) return { ok: false, error: "Use a two-digit issue number, like 05." };
  if (name.length < 2) return { ok: false, error: "Name the drop." };
  if (!["upcoming", "live", "archived"].includes(status)) return { ok: false, error: "Choose a status." };

  const heroFile = formData.get("hero");
  let hero = "";
  try {
    if (heroFile instanceof File && heroFile.size > 0) {
      const [url] = await saveImages([heroFile]);
      hero = url ?? "";
    }
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Could not save the photo." };
  }

  let error = "";
  await updateStore((store) => {
    if (store.drops.some((drop) => drop.code === code && drop.id !== id)) {
      error = `Issue ${code} already exists.`;
      return;
    }
    const current = id ? store.drops.find((drop) => drop.id === id) : undefined;
    if (id && !current) {
      error = "That drop is missing.";
      return;
    }
    const base = slugify(`${code}-${name}`);
    let slug = current?.slug ?? base;
    if (!current) {
      let n = 2;
      while (store.drops.some((drop) => drop.slug === slug)) slug = `${base}-${n++}`;
    }
    const next: Drop = {
      id: current?.id ?? crypto.randomUUID(),
      slug,
      code,
      name,
      story,
      status,
      hero: hero || current?.hero || "",
      releasedAt: status === "upcoming" ? current?.releasedAt ?? "" : current?.releasedAt || new Date().toISOString().slice(0, 10),
    };
    if (current) {
      const index = store.drops.findIndex((drop) => drop.id === current.id);
      store.drops[index] = next;
    } else {
      store.drops.unshift(next);
    }
    if (status === "live") {
      for (const drop of store.drops) {
        if (drop.id !== next.id && drop.status === "live") drop.status = "archived";
      }
    }
  });

  if (error) {
    if (hero) await removeUploads([hero]);
    return { ok: false, error };
  }
  publish();
  redirect("/admin/drops");
}

export async function setOrderStatus(formData: FormData) {
  if (!(await isAdmin())) redirect("/admin/login");
  const id = clean(formData.get("id"), 80);
  const status = clean(formData.get("status"), 20) as Order["status"];
  const allowed: Order["status"][] = ["placed", "confirmed", "shipped", "delivered", "cancelled"];
  if (!allowed.includes(status)) return;

  await updateStore((store) => {
    const order = store.orders.find((item) => item.id === id);
    if (!order || order.status === "cancelled" || order.status === "delivered" || order.status === status) return;
    if (status === "cancelled") {
      for (const item of order.items) {
        const product = store.products.find((entry) => entry.id === item.productId);
        const size = product?.sizes.find((entry) => entry.size === item.size);
        if (size) size.stock += item.qty;
      }
    }
    order.status = status;
  });
  publish();
}
