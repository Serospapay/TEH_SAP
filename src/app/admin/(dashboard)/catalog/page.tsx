import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCatalogSnapshot } from "@/actions/catalog";
import { CatalogClient } from "@/components/admin/CatalogClient";

export const metadata: Metadata = {
  title: "Адмін · Каталог",
  robots: { index: false, follow: false },
};

export default async function AdminCatalogPage() {
  const res = await getCatalogSnapshot();
  if (!res.ok) {
    redirect("/admin/login");
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-xl font-bold tracking-tight text-slate-900">
          Каталог прайсу
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Бренди, моделі пристроїв та послуги ремонту
        </p>
      </div>
      <CatalogClient initial={res.data} />
    </div>
  );
}
