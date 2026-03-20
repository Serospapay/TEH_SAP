import type { OrderStatus } from "@/models/Order";

export type TrackedOrderPayload = {
  orderId: string;
  /** Людсько читабельний номер (FIX-…); для старих заявок може бути порожнім. */
  orderNumber: string;
  status: OrderStatus;
  serviceName: string;
  priceAtMoment: number;
  createdAtIso: string;
};

export type TrackOrderResult =
  | { ok: true; data: TrackedOrderPayload }
  | { ok: false; error: string };
