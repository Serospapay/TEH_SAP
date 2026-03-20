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
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_90%_60%_at_50%_-15%,rgba(79,70,229,0.14),transparent)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_40%_at_100%_50%,rgba(148,163,184,0.15),transparent)] opacity-60"
        aria-hidden
      />

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14 lg:px-8 lg:pt-20">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600 sm:text-sm">
            Прозорий сервіс · Онлайн-оцінка
          </p>
          <h1 className="mt-4 text-balance text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl md:text-5xl md:leading-tight">
            Точна ціна ремонту за{" "}
            <span className="text-indigo-600">3 кліки</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-relaxed text-slate-600 sm:text-lg">
            Без прихованих платежів. Оберіть пристрій або пройдіть швидку
            діагностику — одразу побачите орієнтовну вартість і час роботи.
          </p>
        </div>

        {/* Action cards */}
        <div className="mx-auto mt-12 grid max-w-4xl gap-4 sm:mt-14 sm:grid-cols-2 sm:gap-6">
          <a
            href="#calculator"
            className="group relative flex min-h-[140px] flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 shadow-soft transition duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 sm:min-h-[160px] sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/25 transition group-hover:bg-indigo-700">
                <Calculator className="h-6 w-6" aria-hidden />
              </span>
              <ArrowRight
                className="h-5 w-5 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-indigo-600"
                aria-hidden
              />
            </div>
            <div className="mt-4">
              <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">
                Я знаю, що зламалося
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Калькулятор за брендом і моделлю — оберіть послугу та ціну.
              </p>
            </div>
          </a>

          <Link
            href="/diagnostics"
            className="group relative flex min-h-[140px] flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 shadow-soft transition duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 sm:min-h-[160px] sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-white shadow-lg shadow-slate-900/20 transition group-hover:bg-indigo-600">
                <Stethoscope className="h-6 w-6" aria-hidden />
              </span>
              <ArrowRight
                className="h-5 w-5 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-indigo-600"
                aria-hidden
              />
            </div>
            <div className="mt-4">
              <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">
                Не знаю, потрібна діагностика
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Кілька питань — і ми підберемо типову послугу та ціну.
              </p>
            </div>
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section
        className="border-y border-slate-200/80 bg-white/60 py-14 sm:py-16"
        aria-labelledby="how-heading"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2
              id="how-heading"
              className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
            >
              Як ми працюємо
            </h2>
            <p className="mt-3 text-slate-600">
              Три кроки від оцінки до готового пристрою
            </p>
          </div>
          <ol className="mt-12 grid gap-8 sm:grid-cols-3 sm:gap-6 lg:gap-10">
            <li className="flex flex-col items-center text-center sm:items-start sm:text-left">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700 ring-1 ring-indigo-200/60">
                <Sparkles className="h-7 w-7" aria-hidden />
              </span>
              <h3 className="mt-4 text-base font-semibold text-slate-900">
                Оцінка онлайн
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Калькулятор або діагностика — бачите ціну та час до візиту.
              </p>
            </li>
            <li className="flex flex-col items-center text-center sm:items-start sm:text-left">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700 ring-1 ring-indigo-200/60">
                <Truck className="h-7 w-7" aria-hidden />
              </span>
              <h3 className="mt-4 text-base font-semibold text-slate-900">
                Візит або кур&apos;єр
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Зручний запис: сервіс у місті або доставка пристрою до нас.
              </p>
            </li>
            <li className="flex flex-col items-center text-center sm:items-start sm:text-left">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700 ring-1 ring-indigo-200/60">
                <ClipboardCheck className="h-7 w-7" aria-hidden />
              </span>
              <h3 className="mt-4 text-base font-semibold text-slate-900">
                Готовий пристрій
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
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
            className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
          >
            Калькулятор вартості
          </h2>
          <p className="mt-3 text-slate-600">
            Оберіть бренд, модель і тип ремонту — розрахунок одразу на екрані.
          </p>
        </div>
        <div className="mx-auto mt-10 flex max-w-4xl justify-center">
          <div className="w-full rounded-2xl border border-slate-100 bg-white p-4 shadow-xl shadow-slate-900/5 sm:p-6 md:p-8">
            <RepairCalculator />
          </div>
        </div>
      </section>
    </div>
  );
}
