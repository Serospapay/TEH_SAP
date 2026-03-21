"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import toast from "react-hot-toast";
import { CircleCheck, Loader2 } from "lucide-react";
import { createOrder } from "@/actions/order";
import type { CheckoutSelectedService } from "@/types/order";

type CheckoutVariant = "slate" | "emerald";

const variantStyles: Record<
  CheckoutVariant,
  { ring: string; button: string }
> = {
  slate: {
    ring: "focus:border-brand-800 focus:ring-brand-800",
    button:
      "bg-brand-950 shadow-brand-950/20 hover:bg-brand-900 focus-visible:ring-brand-800",
  },
  emerald: {
    ring: "focus:border-brand-800 focus:ring-brand-800",
    button:
      "bg-brand-950 shadow-brand-950/20 hover:bg-brand-900 focus-visible:ring-brand-800",
  },
};

function formatUah(value: number): string {
  return new Intl.NumberFormat("uk-UA", {
    style: "currency",
    currency: "UAH",
    maximumFractionDigits: 0,
  }).format(value);
}

export interface CheckoutFormProps {
  selectedService: CheckoutSelectedService;
  onCancel: () => void;
  variant?: CheckoutVariant;
}

export function CheckoutForm({
  selectedService,
  onCancel,
  variant = "slate",
}: CheckoutFormProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);

  const vs = variantStyles[variant];

  const handleSubmit = useCallback(
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();

      const trimmedName = name.trim();
      const trimmedPhone = phone.trim();
      const digits = trimmedPhone.replace(/\D/g, "");

      let valid = true;
      if (trimmedName.length < 2) {
        setNameError("Вкажіть ім'я (щонайменше 2 символи).");
        valid = false;
      } else {
        setNameError(null);
      }
      if (digits.length < 10) {
        setPhoneError("Вкажіть коректний телефон (мінімум 10 цифр).");
        valid = false;
      } else {
        setPhoneError(null);
      }
      if (!valid) {
        toast.error("Перевірте поля форми.");
        return;
      }

      setIsSubmitting(true);
      const toastId = toast.loading("Відправляємо замовлення…");
      try {
        const result = await createOrder({
          customerName: trimmedName,
          customerPhone: trimmedPhone,
          customerComment: comment.trim() || undefined,
          serviceId: selectedService.id,
        });
        if (!result.success) {
          toast.error(result.error, { id: toastId });
          return;
        }
        toast.success("Замовлення успішно оформлено.", { id: toastId });
        setOrderId(result.orderId);
        setOrderNumber(result.orderNumber);
        setIsSuccess(true);
      } catch (err) {
        toast.error(
          err instanceof Error
            ? err.message
            : "Помилка відправки. Спробуйте ще раз.",
          { id: toastId }
        );
      } finally {
        setIsSubmitting(false);
      }
    },
    [name, phone, comment, selectedService.id]
  );

  if (isSuccess && orderId && orderNumber) {
    const trackHref = `/track?n=${encodeURIComponent(orderNumber)}`;
    return (
      <div
        className="rounded-2xl border border-brand-200 bg-gradient-to-br from-brand-50 to-white p-6 shadow-inner"
        role="status"
        aria-live="polite"
      >
        <div className="flex flex-col items-center text-center sm:flex-row sm:items-start sm:text-left">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-900">
            <CircleCheck className="h-8 w-8" strokeWidth={2} aria-hidden />
          </span>
          <div className="mt-4 sm:ml-4 sm:mt-0">
            <p className="text-lg font-semibold text-stone-900">
              Замовлення успішно оформлено!
            </p>
            <p className="mt-2 text-sm leading-relaxed text-stone-700">
              Номер заявки:{" "}
              <span className="font-mono text-base font-bold tracking-tight text-brand-950">
                {orderNumber}
              </span>
              . Збережіть його для перевірки статусу. Технічний ID:{" "}
              <span className="font-mono text-xs text-stone-600">{orderId}</span>
              .
            </p>
            <p className="mt-2 text-sm text-stone-600">
              Наш менеджер зателефонує вам найближчим часом.
            </p>
          </div>
        </div>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-start">
          <Link
            href={trackHref}
            className="inline-flex min-h-12 min-w-[200px] items-center justify-center rounded-lg bg-brand-950 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-950/20 transition hover:bg-brand-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-800 focus-visible:ring-offset-2"
          >
            Відстежити статус
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-12 min-w-[200px] items-center justify-center rounded-lg border border-stone-200 bg-white px-6 py-3 text-sm font-semibold text-stone-900 shadow-sm transition hover:bg-stone-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-800 focus-visible:ring-offset-2"
          >
            На головну
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 border-b border-stone-100 pb-4">
        <h3 className="text-base font-semibold text-stone-900">
          Оформлення замовлення
        </h3>
        <p className="mt-1 text-sm text-stone-600">
          Послуга:{" "}
          <span className="font-medium text-stone-900">
            {selectedService.name}
          </span>
        </p>
        <p className="mt-1 text-sm text-stone-500">
          До сплати (орієнтир):{" "}
          <span className="font-semibold tabular-nums text-stone-900">
            {formatUah(selectedService.priceUah)}
          </span>
          {selectedService.durationMinutes != null ? (
            <span className="text-stone-500">
              {" "}
              · ~{selectedService.durationMinutes} хв
            </span>
          ) : null}
        </p>
        <p className="mt-2 text-xs text-stone-500">
          У замовленні зберігається ціна з каталогу на момент відправлення форми
          (вона не зміниться, якщо адмін оновить прайс пізніше).
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label
            htmlFor="checkout-name"
            className="mb-1 block text-sm font-medium text-stone-800"
          >
            Ім&apos;я
          </label>
          <input
            id="checkout-name"
            name="customerName"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setNameError(null);
            }}
            aria-invalid={nameError != null ? "true" : "false"}
            aria-describedby={nameError ? "checkout-name-err" : undefined}
            className={
              nameError
                ? `min-h-12 w-full rounded-lg border border-red-400 px-3 py-3 text-stone-900 shadow-sm transition placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-red-500/35 focus:ring-offset-0 focus:border-red-500`
                : `min-h-12 w-full rounded-lg border border-stone-300 px-3 py-3 text-stone-900 shadow-sm transition placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-offset-0 ${vs.ring}`
            }
            placeholder="Наприклад, Олександр"
            disabled={isSubmitting}
            maxLength={200}
          />
          {nameError ? (
            <p id="checkout-name-err" className="mt-1.5 text-sm text-red-700" role="alert">
              {nameError}
            </p>
          ) : null}
        </div>
        <div>
          <label
            htmlFor="checkout-phone"
            className="mb-1 block text-sm font-medium text-stone-800"
          >
            Телефон
          </label>
          <input
            id="checkout-phone"
            name="customerPhone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              setPhoneError(null);
            }}
            aria-invalid={phoneError != null ? "true" : "false"}
            aria-describedby={phoneError ? "checkout-phone-err" : undefined}
            className={
              phoneError
                ? `min-h-12 w-full rounded-lg border border-red-400 px-3 py-3 text-stone-900 shadow-sm transition placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-red-500/35 focus:ring-offset-0 focus:border-red-500`
                : `min-h-12 w-full rounded-lg border border-stone-300 px-3 py-3 text-stone-900 shadow-sm transition placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-offset-0 ${vs.ring}`
            }
            placeholder="+380 …"
            disabled={isSubmitting}
            maxLength={40}
          />
          {phoneError ? (
            <p id="checkout-phone-err" className="mt-1.5 text-sm text-red-700" role="alert">
              {phoneError}
            </p>
          ) : null}
        </div>
        <div>
          <label
            htmlFor="checkout-comment"
            className="mb-1 block text-sm font-medium text-stone-800"
          >
            Коментар{" "}
            <span className="font-normal text-stone-500">(необов&apos;язково)</span>
          </label>
          <textarea
            id="checkout-comment"
            name="customerComment"
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className={`w-full resize-y rounded-lg border border-stone-300 px-3 py-2.5 text-stone-900 shadow-sm transition placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-offset-0 ${vs.ring}`}
            placeholder="Зручний час дзвінка, додаткові симптоми…"
            disabled={isSubmitting}
            maxLength={2000}
          />
        </div>

        <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="order-2 min-h-12 rounded-lg border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-stone-800 transition hover:bg-stone-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-800 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:order-1"
          >
            Назад
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className={`order-1 flex min-h-12 min-w-[180px] items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white shadow-lg transition focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:order-2 ${vs.button}`}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
                Відправляємо…
              </>
            ) : (
              "Підтвердити замовлення"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
