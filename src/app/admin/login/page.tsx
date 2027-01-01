import { Suspense } from "react";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { LoginForm } from "./login-form";

async function Gate() {
  if (await isAdmin()) redirect("/admin");
  return <LoginForm />;
}

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center px-5">
      <Suspense fallback={<p className="text-xs uppercase tracking-[0.18em]">Studio</p>}>
        <Gate />
      </Suspense>
    </main>
  );
}
