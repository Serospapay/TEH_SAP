import { Schema, model, models, type InferSchemaType } from "mongoose";

const priceLineItemSchema = new Schema(
  {
    label: {
      type: String,
      required: [true, "Позиція прайсу: потрібна назва"],
      trim: true,
      maxlength: 200,
    },
    amountUah: {
      type: Number,
      required: [true, "Позиція прайсу: потрібна сума"],
      min: [0, "Сума не може бути від'ємною"],
    },
  },
  { _id: false }
);

const repairServiceSchema = new Schema(
  {
    /** Назва поломки / виду ремонту */
    name: {
      type: String,
      required: [true, "Назва послуги обов'язкова"],
      trim: true,
      maxlength: 200,
    },
    deviceModel: {
      type: Schema.Types.ObjectId,
      ref: "DeviceModel",
      required: [true, "Посилання на модель обов'язкове"],
      index: true,
    },
    /** Вартість у гривнях (UAH) */
    priceUah: {
      type: Number,
      required: [true, "Ціна обов'язкова"],
      min: [0, "Ціна не може бути від'ємною"],
    },
    /** Орієнтовний час виконання, хв */
    durationMinutes: {
      type: Number,
      required: [true, "Тривалість обов'язкова"],
      min: [1, "Мінімум 1 хвилина"],
      max: [24 * 60, "Максимум 24 години"],
    },
    /** Короткий висновок для клієнта (що робимо і навіщо) */
    clientSummary: {
      type: String,
      trim: true,
      maxlength: 1200,
      required: false,
    },
    /** Маркери «що входить» — відображаються списком */
    scopeBullets: {
      type: [String],
      default: [],
      validate: {
        validator: (v: unknown[]) => Array.isArray(v) && v.length <= 30,
        message: "Не більше 30 пунктів у списку «що входить»",
      },
    },
    /** Орієнтовна розбивка суми (інформативно; сума рядків може відрізнятися від priceUah) */
    priceLineItems: {
      type: [priceLineItemSchema],
      default: [],
      validate: {
        validator: (v: unknown[]) => Array.isArray(v) && v.length <= 15,
        message: "Не більше 15 позицій розбивки ціни",
      },
    },
    /** Що не входить у вказану вартість */
    exclusions: {
      type: [String],
      default: [],
      validate: {
        validator: (v: unknown[]) => Array.isArray(v) && v.length <= 20,
        message: "Не більше 20 пунктів «не входить»",
      },
    },
    /** Дрібний шрифт: гарантія, ризики, уточнення по запчастинах */
    finePrint: {
      type: String,
      trim: true,
      maxlength: 2000,
      required: false,
    },
  },
  {
    timestamps: true,
    collection: "repair_services",
  }
);

repairServiceSchema.index({ deviceModel: 1, name: 1 }, { unique: true });

export type RepairService = InferSchemaType<typeof repairServiceSchema>;
export const RepairServiceModel =
  models.RepairService ?? model("RepairService", repairServiceSchema);
