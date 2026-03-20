import { Schema, model, models, type InferSchemaType } from "mongoose";

export const ORDER_STATUSES = [
  "pending",
  "in_progress",
  "completed",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

const orderSchema = new Schema(
  {
    customerName: {
      type: String,
      required: [true, "Ім'я обов'язкове"],
      trim: true,
      maxlength: 200,
    },
    customerPhone: {
      type: String,
      required: [true, "Телефон обов'язковий"],
      trim: true,
      maxlength: 40,
    },
    customerComment: {
      type: String,
      required: false,
      trim: true,
      maxlength: 2000,
    },
    /** Публічний номер заявки (на кшталт FIX-2025-00001). Нові записи завжди з номером. */
    orderNumber: {
      type: String,
      required: false,
      trim: true,
      maxlength: 32,
      unique: true,
      sparse: true,
      match: [/^FIX-\d{4}-\d{5}$/, "Некоректний формат номера заявки"],
    },
    serviceId: {
      type: Schema.Types.ObjectId,
      ref: "RepairService",
      required: [true, "Послуга обов'язкова"],
      index: true,
    },
    /** Ціна на момент оформлення (знімок з каталогу, не змінюється після зміни прайсу) */
    priceAtMoment: {
      type: Number,
      required: [true, "Ціна обов'язкова"],
      min: [0, "Ціна не може бути від'ємною"],
    },
    status: {
      type: String,
      required: true,
      enum: {
        values: ORDER_STATUSES,
        message: "Невідомий статус замовлення",
      },
      default: "pending",
      index: true,
    },
  },
  {
    timestamps: true,
    collection: "orders",
  }
);

export type Order = InferSchemaType<typeof orderSchema>;
export const OrderModel = models.Order ?? model("Order", orderSchema);
