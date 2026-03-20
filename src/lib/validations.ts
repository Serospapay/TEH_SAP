import { z } from "zod";

/** Повідомлення з першої помилки Zod (для Server Actions). */
export function firstZodIssueMessage(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Помилка валідації даних.";
}

const objectIdHex24 = z
  .string()
  .trim()
  .regex(
    /^[0-9a-fA-F]{24}$/,
    "Некоректний ідентифікатор (очікується 24 символи 0–9, a–f)."
  );

export const orderSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, "Ім'я має містити щонайменше 2 символи."),
  customerPhone: z
    .string()
    .trim()
    .min(1, "Вкажіть номер телефону.")
    .superRefine((val, ctx) => {
      const digits = val.replace(/\D/g, "");
      if (digits.length < 10) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message:
            "Невірний формат телефону: потрібно мінімум 10 цифр.",
        });
      }
    }),
  customerComment: z.string().max(2000).optional(),
  serviceId: objectIdHex24.describe("serviceId"),
});

export type OrderSchemaIn = z.input<typeof orderSchema>;
export type OrderSchemaOut = z.output<typeof orderSchema>;

/** Після safeParse: нормалізує коментар (порожній → undefined). */
export function normalizeOrderComment(
  comment: string | undefined
): string | undefined {
  if (comment === undefined) return undefined;
  const t = comment.trim();
  return t.length === 0 ? undefined : t;
}

export const catalogBrandInputSchema = z.object({
  name: z.string().trim().min(1, "Вкажіть назву бренду."),
  logoUrl: z
    .string()
    .trim()
    .min(1, "Вкажіть URL логотипу.")
    .url("Вкажіть коректний URL логотипу (https://…)."),
  iconName: z
    .string()
    .max(120)
    .optional()
    .transform((s) => {
      if (s === undefined) return undefined;
      const t = s.trim();
      return t === "" ? undefined : t;
    }),
});

export const catalogBrandUpdateSchema = catalogBrandInputSchema.extend({
  id: objectIdHex24,
});

export const catalogDeviceModelInputSchema = z.object({
  name: z.string().trim().min(1, "Вкажіть назву моделі."),
  brandId: objectIdHex24,
  releaseYear: z.coerce
    .number({ error: "Рік випуску має бути числом." })
    .int("Рік має бути цілим числом.")
    .min(1990, "Рік випуску: від 1990.")
    .max(2035, "Рік випуску: до 2035."),
});

export const catalogDeviceModelUpdateSchema =
  catalogDeviceModelInputSchema.extend({
    id: objectIdHex24,
  });

const optionalRichText = (max: number, field: string) =>
  z
    .string()
    .max(max, `${field}: максимум ${max} символів.`)
    .optional()
    .transform((s) => {
      if (s === undefined) return undefined;
      const t = s.trim();
      return t.length === 0 ? undefined : t;
    });

export const catalogRepairServiceInputSchema = z.object({
  name: z.string().trim().min(1, "Вкажіть назву послуги."),
  deviceModelId: objectIdHex24,
  priceUah: z.coerce
    .number({ error: "Вкажіть ціну числом." })
    .finite()
    .positive("Ціна має бути більше 0."),
  durationMinutes: z.coerce
    .number({ error: "Вкажіть тривалість числом." })
    .int("Тривалість має бути цілим числом хвилин.")
    .min(1, "Тривалість: мінімум 1 хвилина.")
    .max(24 * 60, "Тривалість: максимум 24 години."),
  clientSummary: optionalRichText(1200, "Короткий опис для клієнта"),
  finePrint: optionalRichText(2000, "Дрібний шрифт / застереження"),
  scopeBulletsText: z.string().optional(),
  priceLinesText: z.string().optional(),
  exclusionsText: z.string().optional(),
});

export const catalogRepairServiceUpdateSchema =
  catalogRepairServiceInputSchema.extend({
    id: objectIdHex24,
  });

export const catalogByIdSchema = z.object({
  id: objectIdHex24,
});

export const trackOrderInputSchema = z.object({
  orderId: z
    .string()
    .trim()
    .superRefine((val, ctx) => {
      const isHex = /^[0-9a-fA-F]{24}$/.test(val);
      const isPublic = /^FIX-\d{4}-\d{5}$/i.test(val);
      if (!isHex && !isPublic) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message:
            "Вкажіть номер заявки у форматі FIX-РІК-НОМЕР (наприклад, FIX-2025-00001) або 24-символьний ідентифікатор.",
        });
      }
    })
    .transform((val) => (/^FIX-/i.test(val) ? val.toUpperCase() : val)),
  phone: z
    .string()
    .trim()
    .min(1, "Вкажіть номер телефону, вказаний у заявці.")
    .superRefine((val, ctx) => {
      const digits = val.replace(/\D/g, "");
      if (digits.length < 10) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message:
            "Невірний формат телефону: потрібно мінімум 10 цифр.",
        });
      }
    }),
});
