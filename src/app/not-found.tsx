import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col justify-end px-5 py-16 lg:px-8">
      <p className="text-xs uppercase tracking-[0.22em] text-mute">404</p>
      <h1 className="mt-4 font-display text-6xl leading-none lg:text-8xl">Missing</h1>
      <Link href="/shop" className="mt-8 text-xs uppercase tracking-[0.18em] underline underline-offset-4">
        Back to the shop
      </Link>
    </main>
  );
}
