import type { Metadata } from "next";
import Link from "next/link";
import { PageBreadcrumb } from "@/components/PageBreadcrumb";

export const metadata: Metadata = {
  title: "Політика конфіденційності — FixIT",
  description:
    "Як ми обробляємо персональні дані клієнтів сервісу ремонту FixIT.",
};

export default function PrivacyPage() {
  return (
    <div className="relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_90%_50%_at_50%_-10%,rgba(79,70,229,0.08),transparent)]"
        aria-hidden
      />
      <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <PageBreadcrumb
          className="mb-8"
          items={[
            { label: "Головна", href: "/" },
            { label: "Політика конфіденційності" },
          ]}
        />
        <h1 className="text-balance text-3xl font-bold tracking-tight text-stone-900">
          Політика конфіденційності
        </h1>
        <p className="mt-2 text-sm text-stone-500">
          Останнє оновлення: {new Date().getFullYear()}
        </p>
        <div className="mt-8 max-w-none space-y-6 text-[15px] leading-relaxed text-stone-700">
          <p>
            Цей документ описує загальні принципи обробки персональних даних у
            рамках веб-сервісу FixIT (онлайн-розрахунок, оформлення заявок,
            відстеження статусу). Конкретні умови можуть бути уточнені в договорі
            або на стійці сервісу.
          </p>
          <section>
            <h2 className="text-lg font-semibold text-stone-900">
              Які дані ми отримуємо
            </h2>
            <ul className="mt-3 list-inside list-disc space-y-2">
              <li>
                Контактні дані, які ви вказуєте в формах (ім&apos;я, телефон,
                коментар до заявки).
              </li>
              <li>
                Технічні ідентифікатори заявки та дані про обрану послугу з
                каталогу — для виконання замовлення.
              </li>
              <li>
                Службові дані (наприклад, обмеження частоти запитів) — для
                захисту сервісу від зловживань.
              </li>
            </ul>
          </section>
          <section>
            <h2 className="text-lg font-semibold text-stone-900">
              Мета обробки
            </h2>
            <p className="mt-3">
              Зв&apos;язок з вами щодо заявки, виконання ремонту, інформування
              про статус замовлення та покращення якості сервісу.
            </p>
          </section>
          <section>
            <h2 className="text-lg font-semibold text-stone-900">
              Зберігання та безпека
            </h2>
            <p className="mt-3">
              Дані зберігаються в захищеній базі даних. Доступ до адмін-панелі
              обмежений. Рекомендуємо не передавати паролі та одноразові коди в
              поля коментарів.
            </p>
          </section>
          <p className="text-sm text-stone-600">
            Питання щодо персональних даних:{" "}
            <a
              href="mailto:hello@fixit.example"
              className="font-medium text-brand-800 underline-offset-2 hover:underline"
            >
              hello@fixit.example
            </a>
            .
          </p>
        </div>
        <p className="mt-10">
          <Link
            href="/"
            className="text-sm font-medium text-brand-800 underline-offset-2 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-800 focus-visible:ring-offset-2"
          >
            На головну
          </Link>
        </p>
      </article>
    </div>
  );
}
