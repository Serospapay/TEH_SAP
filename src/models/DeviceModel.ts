import { Schema, model, models, type InferSchemaType } from "mongoose";

const deviceModelSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Назва моделі обов'язкова"],
      trim: true,
      maxlength: 200,
    },
    brand: {
      type: Schema.Types.ObjectId,
      ref: "Brand",
      required: [true, "Посилання на бренд обов'язкове"],
      index: true,
    },
    releaseYear: {
      type: Number,
      required: [true, "Рік випуску обов'язковий"],
      min: 1990,
      max: 2035,
    },
  },
  {
    timestamps: true,
    collection: "device_models",
  }
);

deviceModelSchema.index({ brand: 1, name: 1 }, { unique: true });

export type DeviceModel = InferSchemaType<typeof deviceModelSchema>;
export const DeviceModelModel =
  models.DeviceModel ?? model("DeviceModel", deviceModelSchema);
