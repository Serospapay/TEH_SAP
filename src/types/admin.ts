import type { OrderStatus } from "@/models/Order";

/** Рядок таблиці адмінки (серіалізовано з сервера) */
export interface AdminOrderRow {
  id: string;
  /** Публічний номер FIX-… або «—» для старих записів */
  orderNumber: string;
  createdAt: string;
  updatedAt: string;
  customerName: string;
  customerPhone: string;
  customerComment?: string;
  priceAtMoment: number;
  status: OrderStatus;
  serviceName: string;
  deviceModelName: string;
}

/** Lean-представлення populate serviceId + deviceModel */
export interface PopulatedServiceForOrder {
  _id: unknown;
  name: string;
  deviceModel?: { name: string } | null;
}

export interface PopulatedOrderLean {
  _id: unknown;
  orderNumber?: string | null;
  customerName: string;
  customerPhone: string;
  customerComment?: string | null;
  priceAtMoment: number;
  status: OrderStatus;
  createdAt: Date;
  updatedAt: Date;
  serviceId: PopulatedServiceForOrder | unknown | null;
}

export type AdminOrdersResult =
  | { ok: true; data: AdminOrderRow[] }
  | { ok: false; error: string };

export type UpdateOrderResult =
  | { ok: true; order: AdminOrderRow }
  | { ok: false; error: string };

export type DeleteOrderResult =
  | { ok: true }
  | { ok: false; error: string };
