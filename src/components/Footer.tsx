import Link from "next/link";

export function Footer() {
  return (
    <footer
      id="contacts"
      className="mt-auto border-t border-slate-800 bg-slate-900 text-slate-100"
    >
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-10 md:flex-row md:justify-between md:gap-12">
          <div>
            <p className="text-lg font-bold tracking-tight">
              <span className="text-white">Fix</span>
              <span className="text-indigo-400">IT</span>
            </p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-400">
              Сервісний центр нового покоління: прозора ціна, онлайн-оцінка та
              зручний запис.
            </p>
          </div>
          <div className="grid gap-8 sm:grid-cols-2">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Контакти
              </h2>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <a
                    href="tel:+380501234567"
                    className="text-white transition hover:text-indigo-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
                  >
                    +38 (050) 123-45-67
                  </a>
                </li>
                <li>
                  <a
                    href="mailto:hello@fixit.example"
                    className="text-slate-300 transition hover:text-indigo-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
                  >
                    hello@fixit.example
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Графік
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Пн–Пт: 9:00 — 20:00
                <br />
                Сб: 10:00 — 18:00
                <br />
                Нд: вихідний
              </p>
            </div>
          </div>
        </div>
        <div className="mt-10 flex flex-col gap-6 border-t border-slate-800 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <nav
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium"
            aria-label="Навігація по сайту"
          >
            <Link
              href="/"
              className="text-slate-300 transition hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
            >
              Головна
            </Link>
            <Link
              href="/diagnostics"
              className="text-slate-300 transition hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
            >
              Діагностика
            </Link>
            <Link
              href="/track"
              className="text-slate-300 transition hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
            >
              Відстежити замовлення
            </Link>
          </nav>
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} FixIT. Усі права захищені.
          </p>
        </div>
      </div>
    </footer>
  );
}
