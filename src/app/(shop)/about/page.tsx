import type { Metadata } from "next";
import { brand, whatsappHref } from "@/lib/brand";

export const metadata: Metadata = { title: "The house" };

export default function AboutPage() {
  return (
    <article className="page-shell py-16 lg:py-24">
      <p className="kicker">Cataluxe</p>
      <h1 className="display mt-3 text-5xl text-navy lg:text-6xl">The house</h1>
      <div className="mt-12 grid gap-12 lg:grid-cols-12">
        <div className="max-w-xl space-y-5 text-base leading-7 lg:col-span-7">
          <p>
            {brand.slogan} {brand.name} is a clothing house, established in {brand.established}.
          </p>
          <p>
            Caps, tees, sets, and the rest of the collection are priced on this site. New clothes are added as they
            arrive at the house, and every order is delivered across Nigeria.
          </p>
          <p>
            Pay with Paystack or bank transfer. Transfer details go out with the order number. Shipping is free over
            ₦150,000.
          </p>
        </div>
        <dl className="panel space-y-8 p-6 text-sm lg:col-span-4 lg:col-start-9">
          <div>
            <dt className="text-[11px] tracking-[0.18em] text-mute uppercase">Catalog</dt>
            <dd className="mt-2">
              <a href={brand.catalogUrl} target="_blank" rel="noreferrer" className="border-b border-navy pb-0.5">
                {brand.phone}
              </a>
            </dd>
          </div>
          <div>
            <dt className="text-[11px] tracking-[0.18em] text-mute uppercase">Write</dt>
            <dd className="mt-2">
              <a href={whatsappHref("Hello Cataluxe")} className="border-b border-navy pb-0.5">
                Message on WhatsApp
              </a>
            </dd>
          </div>
        </dl>
      </div>
    </article>
  );
}
