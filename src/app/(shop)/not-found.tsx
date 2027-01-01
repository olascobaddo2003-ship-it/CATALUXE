import Link from "next/link";

export default function NotFound() {
  return (
    <div className="px-5 py-24 lg:px-8">
      <p className="text-[11px] uppercase tracking-[0.22em] text-mute">404</p>
      <h1 className="mt-3 font-display text-5xl leading-none lg:text-7xl">Missing</h1>
      <Link href="/shop" className="mt-8 inline-flex text-xs uppercase tracking-[0.18em] underline underline-offset-4">
        Back to the shop
      </Link>
    </div>
  );
}
