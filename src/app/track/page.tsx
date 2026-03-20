import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { TrackOrderForm } from "@/components/TrackOrderForm";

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
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_90%_60%_at_50%_-15%,rgba(79,70,229,0.14),transparent)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_40%_at_100%_50%,rgba(148,163,184,0.15),transparent)] opacity-60"
        aria-hidden
      />

      <section className="mx-auto max-w-3xl px-4 pb-16 pt-10 sm:px-6 sm:pb-20 sm:pt-14 lg:px-8">
        <Link
          href="/"
          className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-indigo-600 transition hover:text-indigo-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          На головну
        </Link>

        <div className="mt-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600 sm:text-sm">
            Статус ремонту
          </p>
          <h1 className="mt-3 text-balance text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Відстежити замовлення
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-pretty text-base leading-relaxed text-slate-600 sm:text-lg">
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
