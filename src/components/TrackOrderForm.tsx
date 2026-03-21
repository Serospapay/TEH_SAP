"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { trackOrder } from "@/actions/track";
import type { TrackedOrderPayload } from "@/types/track";
import type { OrderStatus } from "@/models/Order";
import {
  Check,
  Loader2,
  Package,
  RotateCcw,
  Search,
  Wrench,
  XCircle,
} from "lucide-react";

/** Відповідає серверній валідації: 24-символьний ObjectId або FIX-РІК-NNNNN */
const ORDER_REF_PATTERN = /^([0-9a-fA-F]{24}|FIX-\d{4}-\d{5})$/i;

const inputBase =
  "mt-1 w-full min-h-12 rounded-xl border bg-white px-4 py-3 text-sm text-stone-900 shadow-sm outline-none transition focus:ring-2 disabled:cursor-not-allowed disabled:bg-stone-50";
const inputOk =
  "border-stone-200 focus:border-brand-700 focus:ring-brand-700/25";
const inputErr =
  "border-red-400 focus:border-red-500 focus:ring-red-500/25";
const labelClass = "block text-sm font-medium text-stone-700";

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
  const [formKey, setFormKey] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [orderData, setOrderData] = useState<TrackedOrderPayload | null>(null);
  const [orderFieldError, setOrderFieldError] = useState<string | null>(null);
  const [phoneFieldError, setPhoneFieldError] = useState<string | null>(null);

  useEffect(() => {
    if (!orderData) return;
    const t = window.setTimeout(() => {
      document.getElementById("track-order-result")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 80);
    return () => window.clearTimeout(t);
  }, [orderData]);

  const handleNewSearch = useCallback(() => {
    setOrderData(null);
    setOrderFieldError(null);
    setPhoneFieldError(null);
    setFormKey((k) => k + 1);
  }, []);

  const onSubmit = useCallback(
    async (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setOrderData(null);
      setOrderFieldError(null);
      setPhoneFieldError(null);

      const fd = new FormData(e.currentTarget);
      const orderRefRaw = String(fd.get("orderId") ?? "").trim();
      const phone = String(fd.get("phone") ?? "").trim();

      const orderRefNorm = /^FIX-/i.test(orderRefRaw)
        ? orderRefRaw.toUpperCase()
        : orderRefRaw;

      if (!ORDER_REF_PATTERN.test(orderRefNorm)) {
        const msg =
          "Вкажіть публічний номер (FIX-2025-00001) або 24-символьний ID з підтвердження.";
        setOrderFieldError(msg);
        toast.error(msg);
        return;
      }
      if (!phone) {
        const msg = "Введіть номер телефону з заявки.";
        setPhoneFieldError(msg);
        toast.error(msg);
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
        key={formKey}
        onSubmit={onSubmit}
        className="rounded-2xl border border-stone-200/90 bg-white p-5 shadow-soft sm:p-8"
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
              defaultValue={
                formKey === 0 ? (initialOrderRef?.trim() ?? "") : ""
              }
              aria-invalid={orderFieldError != null ? "true" : "false"}
              aria-describedby={
                orderFieldError ? "track-order-err" : "track-order-hint"
              }
              className={`${inputBase} ${orderFieldError ? inputErr : inputOk}`}
              disabled={isLoading}
            />
            {orderFieldError ? (
              <p id="track-order-err" className="mt-1.5 text-sm text-red-700" role="alert">
                {orderFieldError}
              </p>
            ) : (
              <p id="track-order-hint" className="mt-1.5 text-xs text-stone-600">
                Публічний номер FIX-РІК-НОМЕР з підтвердження або довгий технічний
                ідентифікатор (24 символи).
              </p>
            )}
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
              aria-invalid={phoneFieldError != null ? "true" : "false"}
              aria-describedby={
                phoneFieldError ? "track-phone-err" : "track-phone-hint"
              }
              className={`${inputBase} ${phoneFieldError ? inputErr : inputOk}`}
              disabled={isLoading}
            />
            {phoneFieldError ? (
              <p id="track-phone-err" className="mt-1.5 text-sm text-red-700" role="alert">
                {phoneFieldError}
              </p>
            ) : (
              <p id="track-phone-hint" className="mt-1.5 text-xs text-stone-600">
                Той самий номер, що в заявці (допускаються різні формати запису).
              </p>
            )}
          </div>
        </div>

        <div className="mt-6">
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand-950 px-6 text-sm font-semibold text-white shadow-lg shadow-brand-950/20 transition hover:bg-brand-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-800 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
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
        <div
          id="track-order-result"
          className="scroll-mt-24 space-y-4"
        >
          <div className="sticky top-4 z-10 flex flex-col gap-3 rounded-xl border border-emerald-200/90 bg-emerald-50/95 px-4 py-3 shadow-sm backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-medium text-emerald-950">
              Замовлення знайдено — статус нижче.
            </p>
            <button
              type="button"
              onClick={handleNewSearch}
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg border border-emerald-300 bg-white px-4 text-sm font-semibold text-emerald-900 shadow-sm transition hover:bg-emerald-100/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
            >
              <RotateCcw className="h-4 w-4" aria-hidden />
              Новий пошук
            </button>
          </div>
          <OrderResult data={orderData} />
        </div>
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

      <div className="rounded-2xl border border-stone-200/90 bg-white p-5 shadow-soft sm:p-8">
        <h2 className="text-lg font-semibold text-stone-900 sm:text-xl">
          Дані замовлення
        </h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <dt className="text-xs font-medium uppercase tracking-wide text-stone-500">
              Номер заявки
            </dt>
            <dd className="mt-1 font-mono text-base font-semibold tracking-tight text-brand-950">
              {data.orderNumber.trim() !== ""
                ? data.orderNumber
                : "— (для старих заявок)"}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs font-medium uppercase tracking-wide text-stone-500">
              Технічний ID
            </dt>
            <dd className="mt-1 break-all font-mono text-sm text-stone-700">
              {data.orderId}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-stone-500">
              Послуга
            </dt>
            <dd className="mt-1 text-base font-medium text-stone-900">
              {data.serviceName}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-stone-500">
              Ціна на момент оформлення
            </dt>
            <dd className="mt-1 text-base font-medium text-stone-900">
              {formatMoneyUah(data.priceAtMoment)}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs font-medium uppercase tracking-wide text-stone-500">
              Дата оформлення
            </dt>
            <dd className="mt-1 text-base text-stone-800">
              {formatDateUk(data.createdAtIso)}
            </dd>
          </div>
        </dl>
      </div>

      {!cancelled ? (
        <div className="rounded-2xl border border-stone-200/90 bg-white p-5 shadow-soft sm:p-8">
          <h2 className="text-lg font-semibold text-stone-900 sm:text-xl">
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
                        done ? "bg-emerald-500" : "bg-stone-200"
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
                            ? "border-brand-950 bg-brand-950 text-white ring-4 ring-brand-100"
                            : "border-stone-200 bg-white text-stone-400"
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
                          ? "text-brand-900"
                          : done
                            ? "text-emerald-900"
                            : "text-stone-400"
                      }`}
                    >
                      {step.title}
                    </p>
                    <p
                      className={`mt-1 text-sm ${
                        upcoming ? "text-stone-400" : "text-stone-600"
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
