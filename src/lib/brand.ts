export const brand = {
  name: "Cataluxe",
  established: "2025",
  slogan: "Unleash your strength, unleash your luxury.",
  email: "",
  tiktok: "https://www.tiktok.com/@cataluxe.ng",
  phone: "+234 814 633 1865",
  lines: [
    { label: "07055095306", whatsapp: "2347055095306" },
    { label: "09155083262", whatsapp: "2349155083262" },
  ],
  whatsapp: "2348146331865",
  catalogUrl: "https://wa.me/c/2348146331865",
  bank: {
    bankName: "Your bank",
    accountName: "Cataluxe",
    accountNumber: "0000000000",
  },
} as const;

export function bankReady() {
  return brand.bank.accountNumber !== "0000000000";
}

export function whatsappHref(text?: string, number: string = brand.whatsapp) {
  const base = `https://wa.me/${number}`;
  if (!text) return base;
  return `${base}?text=${encodeURIComponent(text)}`;
}
