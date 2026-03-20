import type { Metadata } from "next";
import Link from "next/link";
import { DiagnosticWizard } from "@/components/DiagnosticWizard";

export const metadata: Metadata = {
  title: "Онлайн-діагностика | FixIT",
  description:
    "Інтерактивне дерево питань для підбору типової послуги ремонту та ціни.",
};

export default function DiagnosticsPage() {
  return (
    <div className="relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_90%_50%_at_50%_-10%,rgba(79,70,229,0.1),transparent)]"
        aria-hidden
      />
      <div className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6 sm:pb-24 sm:pt-12 lg:px-8">
        <nav className="mb-8 text-sm">
          <Link
            href="/"
            className="font-medium text-indigo-700 underline-offset-2 transition hover:text-indigo-900 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
          >
            На головну
          </Link>
        </nav>

        <header className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Онлайн-діагностика
          </p>
          <h1 className="mt-3 text-balance text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl md:text-4xl">
            Підбір послуги за симптомами
          </h1>
          <p className="mt-4 text-pretty text-slate-600">
            Відповідайте на питання крок за кроком — ми запропонуємо релевантну
            послугу з орієнтовною ціною та часом ремонту.
          </p>
        </header>

        <div className="mx-auto flex max-w-xl justify-center">
          <div className="w-full rounded-2xl border border-slate-100 bg-white p-4 shadow-xl shadow-slate-900/5 sm:p-6 md:p-8">
            <DiagnosticWizard />
          </div>
        </div>
      </div>
    </div>
  );
}
