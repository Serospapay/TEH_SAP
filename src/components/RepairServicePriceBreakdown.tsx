"use client";

import { Info, ListChecks, Scale, ShieldAlert } from "lucide-react";

function formatUah(value: number): string {
  return new Intl.NumberFormat("uk-UA", {
    style: "currency",
    currency: "UAH",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} хв`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} год` : `${h} год ${m} хв`;
}

export interface RepairServicePriceBreakdownProps {
  serviceName: string;
  priceUah: number;
  durationMinutes: number;
  /** Підзаголовок: бренд / модель */
  contextLabel?: string;
  clientSummary?: string;
  scopeBullets: string[];
  priceLineItems: { label: string; amountUah: number }[];
  exclusions: string[];
  finePrint?: string;
  /** Заголовок картки */
  heading?: string;
}

export function RepairServicePriceBreakdown({
  serviceName,
  priceUah,
  durationMinutes,
  contextLabel,
  clientSummary,
  scopeBullets,
  priceLineItems,
  exclusions,
  finePrint,
  heading = "Що входить у вартість і як сформована ціна",
}: RepairServicePriceBreakdownProps) {
  const sumLines = priceLineItems.reduce((acc, x) => acc + x.amountUah, 0);
  const mismatch =
    priceLineItems.length > 0 &&
    Math.abs(sumLines - priceUah) > Math.max(5, priceUah * 0.04);

  return (
    <div className="space-y-5 text-left">
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-2 border-b border-slate-100 pb-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h3 className="text-base font-semibold leading-snug text-slate-900 sm:text-lg">
              {serviceName}
            </h3>
            {contextLabel ? (
              <p className="mt-1 text-sm text-slate-600">{contextLabel}</p>
            ) : null}
          </div>
          <div className="shrink-0 text-right">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Орієнтовна сума
            </p>
            <p className="text-2xl font-bold tabular-nums text-slate-900 sm:text-3xl">
              {formatUah(priceUah)}
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Час:{" "}
              <span className="font-medium text-slate-900">
                {formatDuration(durationMinutes)}
              </span>
            </p>
          </div>
        </div>

        <div className="mt-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Info className="h-4 w-4 shrink-0 text-indigo-600" aria-hidden />
            {heading}
          </p>
          {clientSummary ? (
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              {clientSummary}
            </p>
          ) : (
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Вартість залежить від обраного типу запчастини та обсягу робіт; нижче —
              типовий склад ціни для цієї позиції прайсу.
            </p>
          )}
        </div>

        {scopeBullets.length > 0 ? (
          <div className="mt-5">
            <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <ListChecks className="h-4 w-4 text-emerald-600" aria-hidden />
              Що зазвичай входить
            </p>
            <ul className="list-inside list-disc space-y-1.5 text-sm leading-relaxed text-slate-700 marker:text-indigo-500">
              {scopeBullets.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {priceLineItems.length > 0 ? (
          <div className="mt-5">
            <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <Scale className="h-4 w-4 text-slate-600" aria-hidden />
              Орієнтовна структура суми
            </p>
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                    <th className="px-3 py-2">Стаття</th>
                    <th className="px-3 py-2 text-right">Сума</th>
                  </tr>
                </thead>
                <tbody>
                  {priceLineItems.map((row) => (
                    <tr
                      key={`${row.label}-${row.amountUah}`}
                      className="border-t border-slate-100"
                    >
                      <td className="px-3 py-2.5 text-slate-800">{row.label}</td>
                      <td className="px-3 py-2.5 text-right font-medium tabular-nums text-slate-900">
                        {formatUah(row.amountUah)}
                      </td>
                    </tr>
                  ))}
                  <tr className="border-t border-slate-200 bg-slate-50/80 font-semibold">
                    <td className="px-3 py-2.5 text-slate-900">У підсумку (прайс)</td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-slate-900">
                      {formatUah(priceUah)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            {mismatch ? (
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Розбивка вище — навчальна: суми по рядках можуть не збігатися з
                підсумком через округлення, акції або індивідуальний підбір
                запчастини. Кінцева сума на сторінці — та, що вказана в прайсі (
                {formatUah(priceUah)}).
              </p>
            ) : null}
          </div>
        ) : null}

        {exclusions.length > 0 ? (
          <div className="mt-5 rounded-xl border border-amber-200/80 bg-amber-50/60 px-4 py-3">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-amber-900/90">
              Зазвичай не входить у цю вартість
            </p>
            <ul className="list-inside list-disc space-y-1 text-sm text-amber-950/90 marker:text-amber-700">
              {exclusions.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {finePrint ? (
          <div className="mt-5 flex gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-sm leading-relaxed text-slate-700">
            <ShieldAlert
              className="mt-0.5 h-5 w-5 shrink-0 text-slate-500"
              aria-hidden
            />
            <p>{finePrint}</p>
          </div>
        ) : (
          <div className="mt-5 flex gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-sm leading-relaxed text-slate-700">
            <ShieldAlert
              className="mt-0.5 h-5 w-5 shrink-0 text-slate-500"
              aria-hidden
            />
            <p>
              Онлайн-калькулятор показує орієнтовну вартість. Після огляду пристрою
              у сервісі фіксуємо фінальну суму та узгоджуємо її з вами до початку
              ремонту.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
