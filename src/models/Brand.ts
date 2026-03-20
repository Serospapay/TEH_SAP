import { Schema, model, models, type InferSchemaType } from "mongoose";

const brandSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Назва бренду обов'язкова"],
      trim: true,
      maxlength: 120,
    },
    /** URL зображення логотипу (для UI) */
    logoUrl: {
      type: String,
      required: [true, "logoUrl обов'язковий"],
      trim: true,
      maxlength: 2048,
    },
    /** Опційна назва іконки (наприклад, для Lucide) — якщо логотип не завантажується */
    iconName: {
      type: String,
      required: false,
      trim: true,
      maxlength: 120,
    },
  },
  {
    timestamps: true,
    collection: "brands",
  }
);

brandSchema.index({ name: 1 }, { unique: true });

export type Brand = InferSchemaType<typeof brandSchema>;
export const BrandModel = models.Brand ?? model("Brand", brandSchema);
