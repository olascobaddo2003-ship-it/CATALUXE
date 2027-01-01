import type { Metadata } from "next";
import { SavedGrid } from "@/components/saved-grid";

export const metadata: Metadata = { title: "Saved" };

export default function SavedPage() {
  return <SavedGrid />;
}
