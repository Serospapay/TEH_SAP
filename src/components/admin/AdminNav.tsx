"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const base =
  "inline-flex min-h-11 items-center rounded-lg px-4 py-2 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2";

export function AdminNav() {
  const pathname = usePathname();
  const ordersActive = pathname === "/admin";
  const catalogActive = pathname === "/admin/catalog";

  return (
    <nav className="flex flex-wrap items-center gap-2" aria-label="Адмін-меню">
      <Link
        href="/admin"
        className={
          ordersActive
            ? `${base} bg-slate-900 text-white hover:bg-slate-800`
            : `${base} border border-slate-200 bg-white text-slate-800 hover:bg-slate-50`
        }
      >
        Замовлення
      </Link>
      <Link
        href="/admin/catalog"
        className={
          catalogActive
            ? `${base} bg-slate-900 text-white hover:bg-slate-800`
            : `${base} border border-slate-200 bg-white text-slate-800 hover:bg-slate-50`
        }
      >
        Каталог
      </Link>
    </nav>
  );
}
