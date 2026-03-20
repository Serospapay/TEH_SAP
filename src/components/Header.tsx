"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

const nav = [
  { href: "/", label: "Головна" },
  { href: "/diagnostics", label: "Діагностика" },
  { href: "/track", label: "Відстежити замовлення" },
  { href: "/#contacts", label: "Контакти" },
] as const;

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    close();
  }, [pathname, close]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/75 shadow-sm backdrop-blur-md backdrop-saturate-150">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex items-baseline gap-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
        >
          <span className="text-xl font-bold tracking-tight text-slate-900 transition-colors group-hover:text-indigo-700 sm:text-2xl">
            Fix
          </span>
          <span className="text-xl font-bold tracking-tight text-indigo-600 sm:text-2xl">
            IT
          </span>
        </Link>

        <nav
          className="hidden items-center gap-1 md:flex"
          aria-label="Головна навігація"
        >
          {nav.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : item.href.startsWith("/#")
                  ? false
                  : pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ${
                  active
                    ? "bg-indigo-50 text-indigo-800"
                    : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-800 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 md:hidden"
          aria-expanded={open ? "true" : "false"}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? (
            <X className="h-6 w-6" aria-hidden />
          ) : (
            <Menu className="h-6 w-6" aria-hidden />
          )}
          <span className="sr-only">Меню</span>
        </button>
      </div>

      {open && (
        <div
          id="mobile-menu"
          className="border-t border-slate-200/80 bg-white/95 px-4 py-3 shadow-lg backdrop-blur-md md:hidden"
        >
          <nav className="flex flex-col gap-1" aria-label="Мобільна навігація">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="min-h-12 rounded-xl px-3 py-3 text-base font-medium text-slate-800 transition hover:bg-indigo-50 hover:text-indigo-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-600"
                onClick={close}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
