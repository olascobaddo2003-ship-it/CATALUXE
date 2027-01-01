import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page-shell py-24">
      <p className="kicker">404</p>
      <h1 className="display mt-3 text-5xl text-navy lg:text-7xl">Missing</h1>
      <Link href="/shop" className="btn btn-navy mt-8">
        Back to the shop
      </Link>
    </div>
  );
}
