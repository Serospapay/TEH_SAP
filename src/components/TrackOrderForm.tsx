"use client";

import { useCallback, useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { trackOrder } from "@/actions/track";
import type { TrackedOrderPayload } from "@/types/track";
import type { OrderStatus } from "@/models/Order";
import { Check, Loader2, Package, Search, Wrench, XCircle } from "lucide-react";

/** Відповідає серверній валідації: 24-символьний ObjectId або FIX-РІК-NNNNN */
const ORDER_REF_PATTERN = /^([0-9a-fA-F]{24}|FIX-\d{4}-\d{5})$/i;

const inputClass =
  "mt-1 w-full min-h-12 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:bg-slate-50";
const labelClass = "block text-sm font-medium text-slate-700";

const TIMELINE_STEPS: readonly { title: string; description: string }[] = [
  {
    title: "Очікує",
    description: "Заявка прийнята, очікуємо старт ремонту",
  },
  {
    title: "В роботі",
    description: "Майстер виконує ремонт",
  },
  {
    title: "Готово",
    description: "Ремонт завершено — можна забирати пристрій",
  },
];

function stepState(
  status: OrderStatus,
  stepIndex: number
): "done" | "current" | "upcoming" {
  if (status === "completed") return "done";
  if (status === "cancelled") return "upcoming";
  const current =
    status === "pending" ? 0 : status === "in_progress" ? 1 : 0;
  if (stepIndex < current) return "done";
  if (stepIndex === current) return "current";
  return "upcoming";
}

function formatDateUk(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return new Intl.DateTimeFormat("uk-UA", {
      dateStyle: "long",
      timeStyle: "short",
    }).format(d);
  } catch {
    return iso;
  }
}

function formatMoneyUah(n: number): string {
  return new Intl.NumberFormat("uk-UA", {
    style: "currency",
    currency: "UAH",
    maximumFractionDigits: 0,
  }).format(n);
}

export interface TrackOrderFormProps {
  /** Початкове значення з query `?n=` (наприклад після оформлення). */
  initialOrderRef?: string;
}

export function TrackOrderForm({ initialOrderRef }: TrackOrderFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [orderData, setOrderData] = useState<TrackedOrderPayload | null>(null);

  const onSubmit = useCallback(
    async (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setOrderData(null);

      const fd = new FormData(e.currentTarget);
      const orderRefRaw = String(fd.get("orderId") ?? "").trim();
      const phone = String(fd.get("phone") ?? "").trim();

      const orderRefNorm = /^FIX-/i.test(orderRefRaw)
        ? orderRefRaw.toUpperCase()
        : orderRefRaw;

      if (!ORDER_REF_PATTERN.test(orderRefNorm)) {
        toast.error(
          "Вкажіть публічний номер заявки (наприклад, FIX-2025-00001) або 24-символьний ідентифікатор з підтвердження."
        );
        return;
      }
      if (!phone) {
        toast.error("Введіть номер телефону, який ви вказували в заявці.");
        return;
      }

      setIsLoading(true);
      const tid = toast.loading("Шукаємо замовлення…");
      try {
        const result = await trackOrder(orderRefNorm, phone);
        if (!result.ok) {
          toast.error(result.error, { id: tid });
          return;
        }
        toast.success("Замовлення знайдено.", { id: tid });
        setOrderData(result.data);
      } catch {
        toast.error(
          "Не вдалося виконати запит. Перевірте з’єднання та спробуйте ще раз.",
          { id: tid }
        );
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  return (
    <div className="space-y-8">
      <form
        onSubmit={onSubmit}
        className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-soft sm:p-8"
        noValidate
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={labelClass} htmlFor="track-order-id">
              Номер заявки або ID
            </label>
            <input
              id="track-order-id"
              name="orderId"
              type="text"
              inputMode="text"
              autoComplete="off"
              spellCheck={false}
              placeholder="FIX-2025-00001 або 674a1b2c3d4e5f6789012345"
              defaultValue={initialOrderRef?.trim() ?? ""}
              className={inputClass}
              disabled={isLoading}
            />
            <p className="mt-1.5 text-xs text-slate-500">
              Публічний номер FIX-РІК-НОМЕР з підтвердження або довгий технічний
              ідентифікатор (24 символи).
            </p>
          </div>
          <div className="sm:col-span-2">
            <label className={labelClass} htmlFor="track-phone">
              Ваш телефон
            </label>
            <input
              id="track-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              placeholder="+38 (0__) ___-__-__"
              className={inputClass}
              disabled={isLoading}
            />
            <p className="mt-1.5 text-xs text-slate-500">
              Той самий номер, що в заявці (допускаються різні формати запису).
            </p>
          </div>
        </div>

        <div className="mt-6">
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
                Пошук…
              </>
            ) : (
              <>
                <Search className="h-5 w-5" aria-hidden />
                Знайти
              </>
            )}
          </button>
        </div>
      </form>

      {orderData ? (
        <OrderResult data={orderData} />
      ) : null}
    </div>
  );
}

function OrderResult({ data }: { data: TrackedOrderPayload }) {
  const cancelled = data.status === "cancelled";

  return (
    <div className="space-y-6">
      {cancelled ? (
        <div
          role="alert"
          className="flex gap-3 rounded-2xl border border-red-300 bg-red-50 p-5 text-red-950 shadow-sm"
        >
          <XCircle className="h-8 w-8 shrink-0 text-red-600" aria-hidden />
          <div>
            <p className="text-lg font-semibold">Замовлення скасовано</p>
            <p className="mt-1 text-sm text-red-900/90">
              Це замовлення більше не виконується. За деталями зверніться до
              сервісу за контактами на сайті.
            </p>
          </div>
        </div>
      ) : null}

      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-soft sm:p-8">
        <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">
          Дані замовлення
        </h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Номер заявки
            </dt>
            <dd className="mt-1 font-mono text-base font-semibold tracking-tight text-indigo-900">
              {data.orderNumber.trim() !== ""
                ? data.orderNumber
                : "— (для старих заявок)"}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Технічний ID
            </dt>
            <dd className="mt-1 break-all font-mono text-sm text-slate-700">
              {data.orderId}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Послуга
            </dt>
            <dd className="mt-1 text-base font-medium text-slate-900">
              {data.serviceName}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Ціна на момент оформлення
            </dt>
            <dd className="mt-1 text-base font-medium text-slate-900">
              {formatMoneyUah(data.priceAtMoment)}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Дата оформлення
            </dt>
            <dd className="mt-1 text-base text-slate-800">
              {formatDateUk(data.createdAtIso)}
            </dd>
          </div>
        </dl>
      </div>

      {!cancelled ? (
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-soft sm:p-8">
          <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">
            Статус ремонту
          </h2>
          <ol className="mt-6 space-y-0">
            {TIMELINE_STEPS.map((step, i) => {
              const st = stepState(data.status, i);
              const done = st === "done";
              const current = st === "current";
              const upcoming = st === "upcoming";

              return (
                <li key={step.title} className="relative flex gap-4 pb-10 last:pb-0">
                  {i < TIMELINE_STEPS.length - 1 ? (
                    <div
                      className={`absolute left-[18px] top-10 h-[calc(100%-0.5rem)] w-0.5 ${
                        done ? "bg-emerald-500" : "bg-slate-200"
                      }`}
                      aria-hidden
                    />
                  ) : null}
                  <div className="relative z-10 flex shrink-0">
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-full border-2 text-sm font-bold shadow-sm ${
                        done
                          ? "border-emerald-500 bg-emerald-500 text-white"
                          : current
                            ? "border-indigo-600 bg-indigo-600 text-white ring-4 ring-indigo-100"
                            : "border-slate-200 bg-white text-slate-400"
                      }`}
                    >
                      {done ? (
                        <Check className="h-5 w-5" aria-hidden />
                      ) : current ? (
                        i === 0 ? (
                          <Package className="h-4 w-4" aria-hidden />
                        ) : i === 1 ? (
                          <Wrench className="h-4 w-4" aria-hidden />
                        ) : (
                          <Check className="h-4 w-4" aria-hidden />
                        )
                      ) : (
                        <span className="text-xs">{i + 1}</span>
                      )}
                    </span>
                  </div>
                  <div className="min-w-0 pt-0.5">
                    <p
                      className={`text-base font-semibold ${
                        current
                          ? "text-indigo-800"
                          : done
                            ? "text-emerald-900"
                            : "text-slate-400"
                      }`}
                    >
                      {step.title}
                    </p>
                    <p
                      className={`mt-1 text-sm ${
                        upcoming ? "text-slate-400" : "text-slate-600"
                      }`}
                    >
                      {step.description}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      ) : null}
    </div>
  );
}
