import type { Metadata } from "next";

export const metadata: Metadata = { title: "Bag" };

export default function CartLayout({ children }: LayoutProps<"/cart">) {
  return children;
}
