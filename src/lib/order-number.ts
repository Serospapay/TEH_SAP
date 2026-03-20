import { CounterModel } from "@/models/Counter";

/**
 * Виділяє наступний номер заявки виду FIX-РІК-00001 (атомарно через MongoDB).
 */
export async function allocateOrderNumber(): Promise<string> {
  const year = new Date().getFullYear();
  const key = `order-${year}`;
  const doc = await CounterModel.findOneAndUpdate(
    { key },
    { $inc: { seq: 1 } },
    { upsert: true, new: true }
  ).exec();

  const seq = doc?.seq;
  if (typeof seq !== "number" || !Number.isFinite(seq) || seq < 1) {
    throw new Error("Не вдалося отримати номер заявки.");
  }

  return `FIX-${year}-${String(seq).padStart(5, "0")}`;
}
