import type { Metadata } from "next";
import { DiagnosticWizard } from "@/components/DiagnosticWizard";
import { PageBreadcrumb } from "@/components/PageBreadcrumb";

export const metadata: Metadata = {
  title: "Онлайн-діагностика | FixIT",
  description:
    "Інтерактивне дерево питань для підбору типової послуги ремонту та ціни.",
};

export default function DiagnosticsPage() {
  return (
    <div className="relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_85%_50%_at_50%_-12%,rgba(26,31,30,0.06),transparent)]"
        aria-hidden
      />
      <div className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6 sm:pb-24 sm:pt-12 lg:px-8">
        <PageBreadcrumb
          className="mb-8"
          items={[
            { label: "Головна", href: "/" },
            { label: "Онлайн-діагностика" },
          ]}
        />

        <header className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-800">
            Онлайн-діагностика
          </p>
          <h1 className="mt-3 text-balance text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl md:text-4xl">
            Підбір послуги за симптомами
          </h1>
          <p className="text-readable mx-auto mt-4 text-pretty text-stone-600">
            Відповідайте на питання крок за кроком — ми запропонуємо релевантну
            послугу з орієнтовною ціною та часом ремонту.
          </p>
        </header>

        <div className="mx-auto flex max-w-2xl justify-center">
          <div className="w-full rounded-2xl border border-stone-200/80 bg-white p-4 shadow-lift sm:p-6 md:p-8">
            <DiagnosticWizard />
          </div>
        </div>
      </div>
    </div>
  );
}
