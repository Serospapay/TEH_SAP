import type { Metadata } from "next";
import { TrackOrderForm } from "@/components/TrackOrderForm";
import { PageBreadcrumb } from "@/components/PageBreadcrumb";

export const metadata: Metadata = {
  title: "Відстежити замовлення — FixIT",
  description:
    "Перевірте статус ремонту за номером заявки FIX-… або технічним ID та телефоном з заявки.",
};

type TrackPageProps = {
  searchParams: { n?: string | string[] };
};

export default function TrackPage({ searchParams }: TrackPageProps) {
  const raw = searchParams.n;
  const initialOrderRef =
    typeof raw === "string"
      ? raw
      : Array.isArray(raw) && raw[0]
        ? raw[0]
        : undefined;
  return (
    <div className="relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_85%_55%_at_50%_-18%,rgba(26,31,30,0.07),transparent)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_55%_45%_at_100%_40%,rgba(120,113,108,0.09),transparent)] opacity-70"
        aria-hidden
      />

      <section className="mx-auto max-w-3xl px-4 pb-16 pt-10 sm:px-6 sm:pb-20 sm:pt-14 lg:px-8">
        <PageBreadcrumb
          className="mb-8"
          items={[
            { label: "Головна", href: "/" },
            { label: "Відстеження замовлення" },
          ]}
        />

        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-800 sm:text-sm">
            Статус ремонту
          </p>
          <h1 className="mt-3 text-balance text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
            Відстежити замовлення
          </h1>
          <p className="text-readable mx-auto mt-4 max-w-xl text-pretty text-base leading-relaxed text-stone-600 sm:text-lg">
            Введіть публічний номер заявки (FIX-РІК-НОМЕР), технічний ID або
            перейдіть за посиланням після оформлення — і телефон з заявки.
            Покажемо актуальний етап ремонту.
          </p>
        </div>

        <div className="mt-10">
          <TrackOrderForm
            key={initialOrderRef ?? "track-default"}
            initialOrderRef={initialOrderRef}
          />
        </div>
      </section>
    </div>
  );
}
