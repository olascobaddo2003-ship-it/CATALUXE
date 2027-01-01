import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin-nav";
import { isAdmin } from "@/lib/auth";

async function Guard({ children }: { children: React.ReactNode }) {
  if (!(await isAdmin())) redirect("/admin/login");
  return (
    <>
      <AdminNav />
      <div className="px-5 py-10 lg:px-8">{children}</div>
    </>
  );
}

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<p className="px-5 py-10 text-xs uppercase tracking-[0.18em]">Studio</p>}>
      <Guard>{children}</Guard>
    </Suspense>
  );
}
