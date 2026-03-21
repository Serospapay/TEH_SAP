import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  ADMIN_COOKIE_NAME,
  getExpectedSessionToken,
} from "@/lib/admin-session";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "Вхід · Адмін",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const jar = await cookies();
  if (jar.get(ADMIN_COOKIE_NAME)?.value === getExpectedSessionToken()) {
    redirect("/admin");
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center bg-stone-100 px-4 py-12">
      <LoginForm />
    </div>
  );
}
