"use server";

import { headers } from "next/headers";
import mongoose from "mongoose";
import { getClientIpFromHeaders } from "@/lib/client-ip";
import connectDB from "@/lib/mongodb";
import { allocateOrderNumber } from "@/lib/order-number";
import { consumeOrderCreateSlot } from "@/lib/rate-limit";
import {
  firstZodIssueMessage,
  normalizeOrderComment,
  orderSchema,
} from "@/lib/validations";
import { OrderModel, RepairServiceModel } from "@/models";
import type { CreateOrderResult, OrderData } from "@/types/order";

const RATE_LIMIT_MESSAGE =
  "Ви відправили занадто багато заявок. Спробуйте пізніше.";

export async function createOrder(data: OrderData): Promise<CreateOrderResult> {
  try {
    const parsed = orderSchema.safeParse({
      customerName: data.customerName,
      customerPhone: data.customerPhone,
      customerComment: data.customerComment,
      serviceId: data.serviceId,
    });
    if (!parsed.success) {
      return { success: false, error: firstZodIssueMessage(parsed.error) };
    }

    const headerList = headers();
    const clientIp = getClientIpFromHeaders(headerList);
    if (!consumeOrderCreateSlot(clientIp)) {
      return { success: false, error: RATE_LIMIT_MESSAGE };
    }

    const {
      customerName,
      customerPhone,
      customerComment: commentRaw,
      serviceId,
    } = parsed.data;
    const customerComment = normalizeOrderComment(commentRaw);

    await connectDB();

    const raw = await RepairServiceModel.findById(serviceId)
      .lean()
      .exec();

    if (!raw) {
      return {
        success: false,
        error: "Обрану послугу не знайдено. Оновіть сторінку та спробуйте ще раз.",
      };
    }

    const service = raw as unknown as { priceUah: number };
    const priceAtMoment =
      typeof service.priceUah === "number" && !Number.isNaN(service.priceUah)
        ? service.priceUah
        : 0;

    const orderNumber = await allocateOrderNumber();

    const orderDoc = await OrderModel.create({
      customerName,
      customerPhone,
      customerComment,
      serviceId: new mongoose.Types.ObjectId(serviceId),
      orderNumber,
      priceAtMoment,
      status: "pending",
    });

    return {
      success: true,
      orderId: (orderDoc._id as mongoose.Types.ObjectId).toString(),
      orderNumber,
    };
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "Не вдалося зберегти замовлення";
    return { success: false, error: message };
  }
}
