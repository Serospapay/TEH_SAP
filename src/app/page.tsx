import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  ClipboardCheck,
  Sparkles,
  Stethoscope,
  Truck,
} from "lucide-react";
import { RepairCalculator } from "@/components/RepairCalculator";

export default function HomePage() {
  return (
    <div className="relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_90%_55%_at_50%_-20%,rgba(14,165,233,0.14),transparent)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_55%_45%_at_100%_35%,rgba(6,182,212,0.11),transparent)]"
        aria-hidden
      />

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14 lg:px-8 lg:pt-20">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-700 sm:text-sm">
            Прозорий сервіс · Онлайн-оцінка
          </p>
          <h1 className="mt-4 text-balance text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl md:text-5xl md:leading-tight">
            Точна ціна ремонту за{" "}
            <span className="bg-gradient-to-r from-sky-600 via-cyan-600 to-sky-700 bg-clip-text text-transparent">
              3 кліки
            </span>
          </h1>
          <p className="text-readable mx-auto mt-5 text-pretty text-base leading-relaxed text-stone-600 sm:text-lg">
            Без прихованих платежів. Оберіть пристрій або пройдіть швидку
            діагностику — одразу побачите орієнтовну вартість і час роботи.
          </p>
          <p className="mx-auto mt-6">
            <a
              href="#calculator"
              className="inline-flex min-h-12 items-center justify-center rounded-lg bg-gradient-to-r from-sky-600 to-cyan-600 px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-600/30 transition hover:from-sky-700 hover:to-cyan-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
            >
              Розрахувати вартість
            </a>
          </p>
        </div>

        {/* Action cards */}
        <div className="mx-auto mt-12 grid max-w-4xl gap-4 sm:mt-14 sm:grid-cols-2 sm:gap-6">
          <a
            href="#calculator"
            className="group relative flex min-h-[140px] flex-col justify-between overflow-hidden rounded-2xl border border-sky-200/90 bg-white p-6 pt-10 shadow-lift ring-1 ring-sky-200/40 transition duration-300 hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 sm:min-h-[160px] sm:p-8 sm:pt-10"
          >
            <span className="absolute right-4 top-4 rounded bg-gradient-to-r from-sky-700 to-cyan-600 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white sm:right-6 sm:top-6">
              Швидкий старт
            </span>
            <div className="flex items-start justify-between gap-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br from-sky-600 to-cyan-600 text-white shadow-lg shadow-sky-600/25 transition group-hover:from-sky-700 group-hover:to-cyan-700">
                <Calculator className="h-6 w-6" aria-hidden />
              </span>
              <ArrowRight
                className="h-5 w-5 shrink-0 text-stone-400 transition group-hover:translate-x-0.5 group-hover:text-sky-600"
                aria-hidden
              />
            </div>
            <div className="mt-4">
              <h2 className="text-lg font-semibold text-stone-900 sm:text-xl">
                Я знаю, що зламалося
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                Калькулятор за брендом і моделлю — оберіть послугу та ціну.
              </p>
            </div>
          </a>

          <Link
            href="/diagnostics"
            className="group relative flex min-h-[140px] flex-col justify-between overflow-hidden rounded-2xl border border-stone-200/90 bg-white p-6 shadow-soft transition duration-300 hover:-translate-y-0.5 hover:border-sky-200 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 sm:min-h-[160px] sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br from-sky-600 to-cyan-600 text-white shadow-lg shadow-sky-600/20 transition group-hover:from-sky-700 group-hover:to-cyan-700">
                <Stethoscope className="h-6 w-6" aria-hidden />
              </span>
              <ArrowRight
                className="h-5 w-5 shrink-0 text-stone-400 transition group-hover:translate-x-0.5 group-hover:text-sky-600"
                aria-hidden
              />
            </div>
            <div className="mt-4">
              <h2 className="text-lg font-semibold text-stone-900 sm:text-xl">
                Не знаю, потрібна діагностика
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                Кілька питань — і ми підберемо типову послугу та ціну.
              </p>
            </div>
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section
        className="border-y border-sky-100/80 bg-gradient-to-b from-white/90 to-sky-50/40 py-14 sm:py-16"
        aria-labelledby="how-heading"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2
              id="how-heading"
              className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl"
            >
              Як ми працюємо
            </h2>
            <p className="mt-3 text-stone-600">
              Три кроки від оцінки до готового пристрою
            </p>
          </div>
          <ol className="mt-12 grid gap-8 sm:grid-cols-3 sm:gap-6 lg:gap-10">
            <li className="flex flex-col items-center text-center sm:items-start sm:text-left">
              <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-sky-100 text-sky-900 ring-1 ring-sky-200/80">
                <Sparkles className="h-7 w-7" aria-hidden />
              </span>
              <h3 className="mt-4 text-base font-semibold text-stone-900">
                Оцінка онлайн
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                Калькулятор або діагностика — бачите ціну та час до візиту.
              </p>
            </li>
            <li className="flex flex-col items-center text-center sm:items-start sm:text-left">
              <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-sky-100 text-sky-900 ring-1 ring-sky-200/80">
                <Truck className="h-7 w-7" aria-hidden />
              </span>
              <h3 className="mt-4 text-base font-semibold text-stone-900">
                Візит або кур&apos;єр
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                Зручний запис: сервіс у місті або доставка пристрою до нас.
              </p>
            </li>
            <li className="flex flex-col items-center text-center sm:items-start sm:text-left">
              <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-sky-100 text-sky-900 ring-1 ring-sky-200/80">
                <ClipboardCheck className="h-7 w-7" aria-hidden />
              </span>
              <h3 className="mt-4 text-base font-semibold text-stone-900">
                Готовий пристрій
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                Перевірка після ремонту та гарантія на виконані роботи.
              </p>
            </li>
          </ol>
        </div>
      </section>

      {/* Calculator */}
      <section
        id="calculator"
        className="mx-auto max-w-6xl scroll-mt-24 px-4 py-14 sm:px-6 sm:py-20 lg:px-8"
        aria-labelledby="calculator-heading"
      >
        <div className="mx-auto max-w-3xl text-center">
          <h2
            id="calculator-heading"
            className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl"
          >
            Калькулятор вартості
          </h2>
            <p className="text-readable mx-auto mt-3 text-stone-600">
            Оберіть бренд, модель і тип ремонту — розрахунок одразу на екрані.
          </p>
        </div>
        <div className="mx-auto mt-6 max-w-4xl rounded-xl border border-stone-200 bg-stone-50 px-4 py-4 text-sm leading-relaxed text-stone-800 sm:px-5">
          <p>
            <strong className="font-semibold">Орієнтовна вартість.</strong> Ціна
            на сайті — типова за прайсом; фінальна сума після огляду пристрою в
            сервісі може змінитися, якщо знадобляться додаткові роботи або інша
            запчастина.
          </p>
        </div>
        <div className="mx-auto mt-8 flex max-w-4xl justify-center">
          <div className="w-full rounded-2xl border border-stone-200/80 bg-white p-4 shadow-lift sm:p-6 md:p-8">
            <RepairCalculator />
          </div>
        </div>
      </section>
    </div>
  );
}
