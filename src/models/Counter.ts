import { Schema, model, models } from "mongoose";

/**
 * Атомарний лічильник для людсько читабельних номерів заявок (рік + послідовність).
 */
const counterSchema = new Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      maxlength: 64,
    },
    seq: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
  },
  {
    collection: "counters",
  }
);

export const CounterModel = models.Counter ?? model("Counter", counterSchema);
