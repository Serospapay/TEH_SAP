"use client";

import { useCallback, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Trash2 } from "lucide-react";
import {
  deleteOrder,
  updateOrderStatus,
} from "@/actions/admin";
import { ORDER_STATUSES } from "@/models/Order";
import type { OrderStatus } from "@/models/Order";
import type { AdminOrderRow } from "@/types/admin";

type FilterTab = "all" | "pending" | "in_progress" | "archive";

const FILTER_TABS: { id: FilterTab; label: string }[] = [
  { id: "all", label: "Всі" },
  { id: "pending", label: "Нові" },
  { id: "in_progress", label: "В роботі" },
  { id: "archive", label: "Архів" },
];

const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Новий",
  in_progress: "В роботі",
  completed: "Завершено",
  cancelled: "Скасовано",
};

const BADGE: Record<OrderStatus, string> = {
  pending:
    "border-stone-300 bg-stone-100 text-stone-800",
  in_progress:
    "border-brand-200 bg-brand-100 text-brand-950",
  completed:
    "border-emerald-200/90 bg-emerald-50 text-emerald-950",
  cancelled: "border-red-200 bg-red-50 text-red-950",
};

function formatUah(value: number): string {
  return new Intl.NumberFormat("uk-UA", {
    style: "currency",
    currency: "UAH",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("uk-UA", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function matchesFilter(row: AdminOrderRow, tab: FilterTab): boolean {
  if (tab === "all") return true;
  if (tab === "pending") return row.status === "pending";
  if (tab === "in_progress") return row.status === "in_progress";
  if (tab === "archive") {
    return row.status === "completed" || row.status === "cancelled";
  }
  return true;
}

export interface OrdersTableProps {
  initialOrders: AdminOrderRow[];
}

export function OrdersTable({ initialOrders }: OrdersTableProps) {
  const [orders, setOrders] = useState<AdminOrderRow[]>(initialOrders);
  const [filter, setFilter] = useState<FilterTab>("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = useMemo(
    () => orders.filter((o) => matchesFilter(o, filter)),
    [orders, filter]
  );

  const handleStatusChange = useCallback(
    async (orderId: string, newStatus: OrderStatus) => {
      setUpdatingId(orderId);
      const tid = toast.loading("Оновлюємо статус…");
      try {
        const res = await updateOrderStatus(orderId, newStatus);
        if (!res.ok) {
          toast.error(res.error, { id: tid });
          return;
        }
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? res.order : o))
        );
        toast.success("Статус оновлено.", { id: tid });
      } catch (e) {
        toast.error(
          e instanceof Error ? e.message : "Помилка оновлення статусу.",
          { id: tid }
        );
      } finally {
        setUpdatingId(null);
      }
    },
    []
  );

  const handleDelete = useCallback(async (orderId: string) => {
    if (
      !window.confirm(
        "Видалити це замовлення назавжди? Дію неможливо скасувати."
      )
    ) {
      return;
    }
    setDeletingId(orderId);
    const tid = toast.loading("Видаляємо замовлення…");
    try {
      const res = await deleteOrder(orderId);
      if (!res.ok) {
        toast.error(res.error, { id: tid });
        return;
      }
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
      toast.success("Замовлення видалено.", { id: tid });
    } catch (e) {
      toast.error(
        e instanceof Error ? e.message : "Помилка видалення.",
        { id: tid }
      );
    } finally {
      setDeletingId(null);
    }
  }, []);

  return (
    <div className="w-full">
      <div className="mb-6 flex flex-wrap gap-2 border-b border-stone-200 pb-4">
        {FILTER_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setFilter(t.id)}
            className={`min-h-11 rounded-lg px-4 py-2 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-800 focus-visible:ring-offset-2 ${
              filter === t.id
                ? "bg-brand-950 text-white shadow"
                : "border border-stone-200 bg-white text-stone-700 hover:border-stone-300 hover:bg-stone-50"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="space-y-4 md:hidden">
        {filtered.length === 0 ? (
          <p className="rounded-xl border border-stone-200 bg-white px-4 py-10 text-center text-sm text-stone-500">
            Немає замовлень за цим фільтром.
          </p>
        ) : (
          filtered.map((row) => {
            const busy = updatingId === row.id || deletingId === row.id;
            return (
              <article
                key={row.id}
                className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-stone-100 pb-3">
                  <div>
                    <p className="text-xs text-stone-500">Дата</p>
                    <p className="text-sm font-medium text-stone-900">
                      {formatDate(row.createdAt)}
                    </p>
                  </div>
                  <span
                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${BADGE[row.status]}`}
                  >
                    {STATUS_LABEL[row.status]}
                  </span>
                </div>
                <p className="mt-3 font-mono text-xs text-stone-800">
                  {row.orderNumber}
                </p>
                <p className="mt-2 font-medium text-stone-900">{row.customerName}</p>
                <a
                  href={`tel:${row.customerPhone.replace(/\s/g, "")}`}
                  className="text-sm text-brand-800 hover:underline"
                >
                  {row.customerPhone}
                </a>
                <div className="mt-3 text-sm">
                  <p className="font-medium text-stone-900">{row.serviceName}</p>
                  <p className="text-xs text-stone-500">{row.deviceModelName}</p>
                  <p className="mt-1 font-semibold tabular-nums text-stone-900">
                    {formatUah(row.priceAtMoment)}
                  </p>
                </div>
                {row.customerComment ? (
                  <p className="mt-2 line-clamp-3 text-xs text-stone-600">
                    {row.customerComment}
                  </p>
                ) : null}
                <div className="mt-4 flex flex-col gap-2">
                  <label className="text-xs font-medium text-stone-500">
                    Змінити статус
                  </label>
                  <select
                    value={row.status}
                    disabled={busy}
                    onChange={(e) =>
                      handleStatusChange(row.id, e.target.value as OrderStatus)
                    }
                    className="min-h-11 w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 shadow-sm focus:border-brand-800 focus:outline-none focus:ring-2 focus:ring-brand-800 disabled:opacity-50"
                    aria-label={`Змінити статус для ${row.customerName}`}
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {STATUS_LABEL[s]}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleDelete(row.id)}
                    disabled={busy}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 text-sm font-medium text-red-800 hover:bg-red-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden />
                    Видалити
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>

      <div className="hidden overflow-x-auto rounded-xl border border-stone-200 bg-white shadow-sm md:block">
        <table className="w-full min-w-[900px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-stone-200 bg-stone-50 text-stone-600">
              <th className="whitespace-nowrap px-4 py-3 font-semibold">
                Дата
              </th>
              <th className="whitespace-nowrap px-4 py-3 font-semibold">
                Номер
              </th>
              <th className="whitespace-nowrap px-4 py-3 font-semibold">
                Клієнт
              </th>
              <th className="min-w-[200px] px-4 py-3 font-semibold">
                Послуга
              </th>
              <th className="min-w-[200px] px-4 py-3 font-semibold">
                Коментар
              </th>
              <th className="whitespace-nowrap px-4 py-3 font-semibold">
                Статус
              </th>
              <th className="whitespace-nowrap px-4 py-3 font-semibold">
                Дії
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-12 text-center text-stone-500"
                >
                  Немає замовлень за цим фільтром.
                </td>
              </tr>
            ) : (
              filtered.map((row) => {
                const busy = updatingId === row.id || deletingId === row.id;
                return (
                  <tr
                    key={row.id}
                    className="border-b border-stone-100 last:border-0 hover:bg-stone-50/90"
                  >
                    <td className="whitespace-nowrap px-4 py-3 text-stone-900">
                      {formatDate(row.createdAt)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-stone-800">
                      {row.orderNumber}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-stone-900">
                        {row.customerName}
                      </div>
                      <a
                        href={`tel:${row.customerPhone.replace(/\s/g, "")}`}
                        className="text-brand-800 hover:underline"
                      >
                        {row.customerPhone}
                      </a>
                    </td>
                    <td className="px-4 py-3 text-stone-800">
                      <div className="font-medium">{row.serviceName}</div>
                      <div className="text-xs text-stone-500">
                        {row.deviceModelName}
                      </div>
                      <div className="mt-1 font-semibold tabular-nums text-stone-900">
                        {formatUah(row.priceAtMoment)}
                      </div>
                    </td>
                    <td className="max-w-[240px] px-4 py-3 text-stone-600">
                      <span className="line-clamp-3" title={row.customerComment}>
                        {row.customerComment || "—"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                        <span
                          className={`inline-flex w-fit rounded-full border px-2.5 py-0.5 text-xs font-medium ${BADGE[row.status]}`}
                        >
                          {STATUS_LABEL[row.status]}
                        </span>
                        <select
                          value={row.status}
                          disabled={busy}
                          onChange={(e) =>
                            handleStatusChange(
                              row.id,
                              e.target.value as OrderStatus
                            )
                          }
                          className="min-h-10 min-w-[140px] rounded-lg border border-stone-200 bg-white px-2 py-2 text-sm text-stone-900 shadow-sm transition focus:border-brand-800 focus:outline-none focus:ring-2 focus:ring-brand-800 focus:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50"
                          aria-label={`Змінити статус для ${row.customerName}`}
                        >
                          {ORDER_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {STATUS_LABEL[s]}
                            </option>
                          ))}
                        </select>
                        {updatingId === row.id ? (
                          <span className="text-xs text-stone-500">
                            Збереження…
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleDelete(row.id)}
                        disabled={busy}
                        className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg border border-red-200 bg-white text-red-700 transition hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        aria-label="Видалити замовлення"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
