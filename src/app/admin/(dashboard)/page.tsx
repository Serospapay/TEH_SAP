import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminOrders } from "@/actions/admin";
import { OrdersTable } from "@/components/admin/OrdersTable";

export const metadata: Metadata = {
  title: "Адмін · Замовлення",
  robots: { index: false, follow: false },
};

export default async function AdminDashboardPage() {
  const res = await getAdminOrders();
  if (!res.ok) {
    redirect("/admin/login");
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-xl font-bold tracking-tight text-slate-900">
          Панель замовлень
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Модерація та зміна статусів
        </p>
      </div>
      <OrdersTable initialOrders={res.data} />
    </div>
  );
}
