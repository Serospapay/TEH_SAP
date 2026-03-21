import Link from "next/link";

export function Footer() {
  return (
    <footer
      id="contacts"
      className="mt-auto border-t border-brand-950 bg-brand-950 text-stone-100"
    >
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-10 md:flex-row md:justify-between md:gap-12">
          <div>
            <p className="text-lg font-bold tracking-tight">
              <span className="text-white">Fix</span>
              <span className="text-sky-400">IT</span>
            </p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-stone-400">
              Сервісний центр нового покоління: прозора ціна, онлайн-оцінка та
              зручний запис.
            </p>
          </div>
          <div className="grid gap-8 sm:grid-cols-2">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Контакти
              </h2>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <a
                    href="tel:+380501234567"
                    className="text-white transition hover:text-sky-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-brand-950"
                  >
                    +38 (050) 123-45-67
                  </a>
                </li>
                <li>
                  <a
                    href="mailto:hello@fixit.example"
                    className="text-stone-300 transition hover:text-sky-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-brand-950"
                  >
                    hello@fixit.example
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Графік
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-stone-300">
                Пн–Пт: 9:00 — 20:00
                <br />
                Сб: 10:00 — 18:00
                <br />
                Нд: вихідний
              </p>
            </div>
          </div>
        </div>
        <div className="mt-10 flex flex-col gap-6 border-t border-stone-800/60 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <nav
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium"
            aria-label="Навігація по сайту"
          >
            <Link
              href="/"
              className="text-stone-300 transition hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-brand-950"
            >
              Головна
            </Link>
            <Link
              href="/diagnostics"
              className="text-stone-300 transition hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-brand-950"
            >
              Діагностика
            </Link>
            <Link
              href="/track"
              className="text-stone-300 transition hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-brand-950"
            >
              Відстежити замовлення
            </Link>
            <Link
              href="/privacy"
              className="text-stone-300 transition hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-brand-950"
            >
              Політика конфіденційності
            </Link>
            <a
              href="#contacts"
              className="text-stone-300 transition hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-brand-950"
            >
              Контакти
            </a>
          </nav>
          <p className="text-xs text-stone-500">
            © {new Date().getFullYear()} FixIT. Усі права захищені.
          </p>
        </div>
      </div>
    </footer>
  );
}
