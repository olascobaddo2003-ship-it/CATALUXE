import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col justify-end bg-paper px-5 py-16 text-ink lg:px-8">
      <p className="kicker">404</p>
      <h1 className="display mt-4 text-6xl text-navy lg:text-8xl">Missing</h1>
      <Link href="/shop" className="btn btn-navy mt-8 w-fit">
        Back to the shop
      </Link>
    </main>
  );
}
