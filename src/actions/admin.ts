"use server";

import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import {
  ORDER_STATUSES,
  OrderModel,
  type OrderStatus,
} from "@/models/Order";
import { assertAdminSession } from "@/lib/admin-session";
import type {
  AdminOrderRow,
  AdminOrdersResult,
  DeleteOrderResult,
  PopulatedOrderLean,
  PopulatedServiceForOrder,
  UpdateOrderResult,
} from "@/types/admin";

function isPopulatedService(
  v: unknown
): v is PopulatedServiceForOrder {
  return (
    typeof v === "object" &&
    v !== null &&
    "name" in v &&
    typeof (v as { name: unknown }).name === "string"
  );
}

function deviceModelNameFromService(svc: PopulatedServiceForOrder): string {
  const dm = svc.deviceModel;
  if (
    dm &&
    typeof dm === "object" &&
    "name" in dm &&
    typeof (dm as { name: unknown }).name === "string"
  ) {
    return (dm as { name: string }).name;
  }
  return "—";
}

function isOrderStatus(value: string): value is OrderStatus {
  return (ORDER_STATUSES as readonly string[]).includes(value);
}

function mapLeanToRow(doc: PopulatedOrderLean): AdminOrderRow {
  const sid = doc.serviceId;
  let serviceName = "—";
  let deviceModelName = "—";
  if (isPopulatedService(sid)) {
    serviceName = sid.name;
    deviceModelName = deviceModelNameFromService(sid);
  }

  return {
    id: String(doc._id),
    orderNumber:
      typeof doc.orderNumber === "string" && doc.orderNumber.trim() !== ""
        ? doc.orderNumber
        : "—",
    createdAt:
      doc.createdAt instanceof Date
        ? doc.createdAt.toISOString()
        : String(doc.createdAt),
    updatedAt:
      doc.updatedAt instanceof Date
        ? doc.updatedAt.toISOString()
        : String(doc.updatedAt),
    customerName: doc.customerName,
    customerPhone: doc.customerPhone,
    customerComment: doc.customerComment ?? undefined,
    priceAtMoment: doc.priceAtMoment,
    status: doc.status,
    serviceName,
    deviceModelName,
  };
}

export async function getAdminOrders(): Promise<AdminOrdersResult> {
  try {
    if (!(await assertAdminSession())) {
      return { ok: false, error: "Доступ заборонено" };
    }
    await connectDB();

    const rows = await OrderModel.find()
      .sort({ createdAt: -1 })
      .populate({
        path: "serviceId",
        select: "name deviceModel",
        populate: {
          path: "deviceModel",
          select: "name",
        },
      })
      .lean()
      .exec();

    const data: AdminOrderRow[] = (rows as unknown as PopulatedOrderLean[]).map(
      (r) => mapLeanToRow(r)
    );
    return { ok: true, data };
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "Не вдалося завантажити замовлення";
    return { ok: false, error: message };
  }
}

export async function updateOrderStatus(
  orderId: string,
  newStatus: string
): Promise<UpdateOrderResult> {
  try {
    if (!(await assertAdminSession())) {
      return { ok: false, error: "Доступ заборонено" };
    }
    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return { ok: false, error: "Невірний ID замовлення" };
    }
    if (!isOrderStatus(newStatus)) {
      return { ok: false, error: "Невідомий статус" };
    }

    await connectDB();
    const updated = await OrderModel.findByIdAndUpdate(
      orderId,
      { status: newStatus },
      { new: true, runValidators: true }
    )
      .populate({
        path: "serviceId",
        select: "name deviceModel",
        populate: {
          path: "deviceModel",
          select: "name",
        },
      })
      .lean()
      .exec();

    if (!updated) {
      return { ok: false, error: "Замовлення не знайдено" };
    }

    return {
      ok: true,
      order: mapLeanToRow(updated as unknown as PopulatedOrderLean),
    };
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "Не вдалося оновити статус";
    return { ok: false, error: message };
  }
}

export async function deleteOrder(orderId: string): Promise<DeleteOrderResult> {
  try {
    if (!(await assertAdminSession())) {
      return { ok: false, error: "Доступ заборонено" };
    }
    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return { ok: false, error: "Невірний ID замовлення" };
    }

    await connectDB();
    const res = await OrderModel.findByIdAndDelete(orderId).exec();
    if (!res) {
      return { ok: false, error: "Замовлення не знайдено" };
    }
    return { ok: true };
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "Не вдалося видалити замовлення";
    return { ok: false, error: message };
  }
}
