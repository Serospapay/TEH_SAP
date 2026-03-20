"use server";

import { headers } from "next/headers";
import mongoose from "mongoose";
import { getClientIpFromHeaders } from "@/lib/client-ip";
import connectDB from "@/lib/mongodb";
import { consumeTrackLookupSlot } from "@/lib/rate-limit";
import { firstZodIssueMessage, trackOrderInputSchema } from "@/lib/validations";
import { OrderModel } from "@/models/Order";
import type { OrderStatus } from "@/models/Order";
import type { TrackOrderResult } from "@/types/track";

const NOT_FOUND_MESSAGE =
  "Замовлення не знайдено або дані не співпадають.";

const TRACK_RATE_LIMIT_MESSAGE =
  "Занадто багато запитів. Спробуйте пізніше.";

/** Порівняння телефонів: лише цифри, останні 9 цифр для сумісності +38 / 0… */
function phonesMatch(input: string, stored: string): boolean {
  const a = input.replace(/\D/g, "");
  const b = stored.replace(/\D/g, "");
  if (a.length === 0 || b.length === 0) return false;
  if (a === b) return true;
  const tail = (d: string) =>
    d.length > 9 ? d.slice(-9) : d;
  return tail(a) === tail(b);
}

function isOrderStatus(value: string): value is OrderStatus {
  return (
    value === "pending" ||
    value === "in_progress" ||
    value === "completed" ||
    value === "cancelled"
  );
}

type LeanPopulatedOrder = {
  _id: mongoose.Types.ObjectId;
  orderNumber?: string | null;
  customerPhone: string;
  status: string;
  priceAtMoment: number;
  createdAt?: Date;
  serviceId: unknown;
};

function serviceNameFromPopulate(serviceId: unknown): string {
  if (
    typeof serviceId === "object" &&
    serviceId !== null &&
    "name" in serviceId &&
    typeof (serviceId as { name: unknown }).name === "string"
  ) {
    return (serviceId as { name: string }).name;
  }
  return "Послуга";
}

export async function trackOrder(
  orderId: string,
  phone: string
): Promise<TrackOrderResult> {
  const parsed = trackOrderInputSchema.safeParse({ orderId, phone });
  if (!parsed.success) {
    return { ok: false, error: firstZodIssueMessage(parsed.error) };
  }
  const orderRef = parsed.data.orderId;
  const phoneTrim = parsed.data.phone;

  try {
    const headerList = headers();
    const clientIp = getClientIpFromHeaders(headerList);
    if (!consumeTrackLookupSlot(clientIp)) {
      return { ok: false, error: TRACK_RATE_LIMIT_MESSAGE };
    }

    await connectDB();

    const isObjectIdHex =
      /^[0-9a-fA-F]{24}$/.test(orderRef) &&
      mongoose.Types.ObjectId.isValid(orderRef);

    const doc = isObjectIdHex
      ? await OrderModel.findById(orderRef)
          .populate("serviceId", "name")
          .lean()
          .exec()
      : await OrderModel.findOne({ orderNumber: orderRef })
          .populate("serviceId", "name")
          .lean()
          .exec();

    if (!doc) {
      return { ok: false, error: NOT_FOUND_MESSAGE };
    }

    const order = doc as unknown as LeanPopulatedOrder;

    if (!phonesMatch(phoneTrim, order.customerPhone)) {
      return { ok: false, error: NOT_FOUND_MESSAGE };
    }

    if (!isOrderStatus(order.status)) {
      return { ok: false, error: NOT_FOUND_MESSAGE };
    }

    const created = order.createdAt;
    const createdAtIso =
      created instanceof Date && !Number.isNaN(created.getTime())
        ? created.toISOString()
        : new Date().toISOString();

    const publicNumber =
      typeof order.orderNumber === "string" && order.orderNumber.trim() !== ""
        ? order.orderNumber.trim()
        : "";

    return {
      ok: true,
      data: {
        orderId: String(order._id),
        orderNumber: publicNumber,
        status: order.status,
        serviceName: serviceNameFromPopulate(order.serviceId),
        priceAtMoment: order.priceAtMoment,
        createdAtIso,
      },
    };
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "Не вдалося перевірити замовлення.";
    return { ok: false, error: message };
  }
}
