"use server";

import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import connectDB from "@/lib/mongodb";
import { assertAdminSession } from "@/lib/admin-session";
import { BrandModel } from "@/models/Brand";
import { DeviceModelModel } from "@/models/DeviceModel";
import { RepairServiceModel } from "@/models/RepairService";
import { OrderModel } from "@/models/Order";
import {
  catalogBrandInputSchema,
  catalogBrandUpdateSchema,
  catalogByIdSchema,
  catalogDeviceModelInputSchema,
  catalogDeviceModelUpdateSchema,
  catalogRepairServiceInputSchema,
  catalogRepairServiceUpdateSchema,
  firstZodIssueMessage,
} from "@/lib/validations";
import {
  parseBulletLines,
  parseExclusionLines,
  parsePriceLineItems,
} from "@/lib/repair-service-fields";
import type {
  CatalogBrandRow,
  CatalogDeviceModelRow,
  CatalogMutationResult,
  CatalogRepairServiceRow,
  CatalogSnapshot,
  CatalogSnapshotResult,
} from "@/types/catalog";

function revalidateCatalogViews(): void {
  revalidatePath("/admin/catalog");
  revalidatePath("/");
}

function mongoFriendlyError(err: unknown): string {
  if (err instanceof mongoose.Error.ValidationError) {
    const first = Object.values(err.errors)[0];
    return first?.message ?? "Помилка валідації даних.";
  }
  if (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code: unknown }).code === 11000
  ) {
    return "Запис з такими даними вже існує.";
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return "Невідома помилка. Спробуйте ще раз.";
}

function idFromPopulatedRef(ref: unknown): string {
  if (typeof ref === "object" && ref !== null && "_id" in ref) {
    return String((ref as { _id: unknown })._id);
  }
  return String(ref);
}

/** Вузькі типи для `.lean()` після populate — Mongoose дає надто широкий union. */
type LeanBrandDoc = {
  _id: mongoose.Types.ObjectId;
  name: string;
  logoUrl: string;
  iconName?: string | null;
};

type LeanDeviceModelDoc = {
  _id: mongoose.Types.ObjectId;
  name: string;
  releaseYear: number;
  brand: unknown;
};

type LeanRepairServiceDoc = {
  _id: mongoose.Types.ObjectId;
  name: string;
  priceUah: number;
  durationMinutes: number;
  deviceModel: unknown;
  clientSummary?: string | null;
  scopeBullets?: string[];
  priceLineItems?: { label: string; amountUah: number }[];
  exclusions?: string[];
  finePrint?: string | null;
};

export async function getCatalogSnapshot(): Promise<CatalogSnapshotResult> {
  if (!(await assertAdminSession())) {
    return { ok: false, error: "Немає доступу." };
  }
  try {
    await connectDB();
    const [brandsRaw, modelsRaw, servicesRaw] = await Promise.all([
      BrandModel.find().lean().sort({ name: 1 }).exec(),
      DeviceModelModel.find()
        .populate("brand", "name")
        .lean()
        .sort({ name: 1 })
        .exec(),
      RepairServiceModel.find()
        .populate({
          path: "deviceModel",
          select: "name brand",
          populate: { path: "brand", select: "name" },
        })
        .lean()
        .sort({ name: 1 })
        .exec(),
    ]);

    const brandDocs = brandsRaw as unknown as LeanBrandDoc[];
    const modelDocs = modelsRaw as unknown as LeanDeviceModelDoc[];
    const serviceDocs = servicesRaw as unknown as LeanRepairServiceDoc[];

    const brands: CatalogBrandRow[] = brandDocs.map((b) => ({
      id: String(b._id),
      name: b.name,
      logoUrl: b.logoUrl,
      iconName: b.iconName ?? undefined,
    }));

    const deviceModels: CatalogDeviceModelRow[] = modelDocs.map((m) => {
      const b = m.brand;
      const brandName =
        b && typeof b === "object" && "name" in b && typeof b.name === "string"
          ? b.name
          : "—";
      return {
        id: String(m._id),
        name: m.name,
        releaseYear: m.releaseYear,
        brandId: idFromPopulatedRef(m.brand),
        brandName,
      };
    });

    const repairServices: CatalogRepairServiceRow[] = serviceDocs.map((s) => {
      const dm = s.deviceModel;
      let brandName = "—";
      let modelName = "—";
      if (dm && typeof dm === "object") {
        if ("name" in dm && typeof dm.name === "string") modelName = dm.name;
        const br = "brand" in dm ? dm.brand : undefined;
        if (
          br &&
          typeof br === "object" &&
          "name" in br &&
          typeof (br as { name: unknown }).name === "string"
        ) {
          brandName = (br as { name: string }).name;
        }
      }
      const cs =
        typeof s.clientSummary === "string" && s.clientSummary.trim() !== ""
          ? s.clientSummary.trim()
          : undefined;
      const fp =
        typeof s.finePrint === "string" && s.finePrint.trim() !== ""
          ? s.finePrint.trim()
          : undefined;
      return {
        id: String(s._id),
        name: s.name,
        priceUah: s.priceUah,
        durationMinutes: s.durationMinutes,
        deviceModelId: idFromPopulatedRef(s.deviceModel),
        brandName,
        modelName,
        scopeBullets: Array.isArray(s.scopeBullets) ? s.scopeBullets : [],
        priceLineItems: Array.isArray(s.priceLineItems)
          ? s.priceLineItems.map((x) => ({
              label: String(x.label),
              amountUah: Number(x.amountUah),
            }))
          : [],
        exclusions: Array.isArray(s.exclusions) ? s.exclusions : [],
        ...(cs ? { clientSummary: cs } : {}),
        ...(fp ? { finePrint: fp } : {}),
      };
    });

    const data: CatalogSnapshot = {
      brands,
      deviceModels,
      repairServices,
    };
    return { ok: true, data };
  } catch (err) {
    return { ok: false, error: mongoFriendlyError(err) };
  }
}

export async function addBrand(input: {
  name: string;
  logoUrl: string;
  iconName?: string;
}): Promise<CatalogMutationResult> {
  if (!(await assertAdminSession())) {
    return { ok: false, error: "Немає доступу." };
  }
  const parsed = catalogBrandInputSchema.safeParse({
    name: input.name,
    logoUrl: input.logoUrl,
    iconName: input.iconName,
  });
  if (!parsed.success) {
    return { ok: false, error: firstZodIssueMessage(parsed.error) };
  }
  const { name, logoUrl, iconName } = parsed.data;
  try {
    await connectDB();
    await BrandModel.create({
      name,
      logoUrl,
      ...(iconName ? { iconName } : {}),
    });
    revalidateCatalogViews();
    return { ok: true };
  } catch (err) {
    return { ok: false, error: mongoFriendlyError(err) };
  }
}

export async function updateBrand(input: {
  id: string;
  name: string;
  logoUrl: string;
  iconName?: string;
}): Promise<CatalogMutationResult> {
  if (!(await assertAdminSession())) {
    return { ok: false, error: "Немає доступу." };
  }
  const parsed = catalogBrandUpdateSchema.safeParse({
    id: input.id,
    name: input.name,
    logoUrl: input.logoUrl,
    iconName: input.iconName,
  });
  if (!parsed.success) {
    return { ok: false, error: firstZodIssueMessage(parsed.error) };
  }
  const { id, name, logoUrl, iconName } = parsed.data;
  try {
    await connectDB();
    const updated = await BrandModel.findByIdAndUpdate(
      id,
      {
        name,
        logoUrl,
        iconName,
      },
      { new: true, runValidators: true }
    ).exec();
    if (!updated) {
      return { ok: false, error: "Бренд не знайдено." };
    }
    revalidateCatalogViews();
    return { ok: true };
  } catch (err) {
    return { ok: false, error: mongoFriendlyError(err) };
  }
}

export async function deleteBrand(input: {
  id: string;
}): Promise<CatalogMutationResult> {
  if (!(await assertAdminSession())) {
    return { ok: false, error: "Немає доступу." };
  }
  const parsed = catalogByIdSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: firstZodIssueMessage(parsed.error) };
  }
  const { id } = parsed.data;
  try {
    await connectDB();
    const linked = await DeviceModelModel.countDocuments({
      brand: id,
    }).exec();
    if (linked > 0) {
      return {
        ok: false,
        error: "Неможливо видалити: є прив'язані моделі пристрою.",
      };
    }
    const deleted = await BrandModel.findByIdAndDelete(id).exec();
    if (!deleted) {
      return { ok: false, error: "Бренд не знайдено." };
    }
    revalidateCatalogViews();
    return { ok: true };
  } catch (err) {
    return { ok: false, error: mongoFriendlyError(err) };
  }
}

export async function addDeviceModel(input: {
  name: string;
  brandId: string;
  releaseYear: number;
}): Promise<CatalogMutationResult> {
  if (!(await assertAdminSession())) {
    return { ok: false, error: "Немає доступу." };
  }
  const parsed = catalogDeviceModelInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: firstZodIssueMessage(parsed.error) };
  }
  const { name, brandId, releaseYear } = parsed.data;
  try {
    await connectDB();
    await DeviceModelModel.create({
      name,
      brand: brandId,
      releaseYear,
    });
    revalidateCatalogViews();
    return { ok: true };
  } catch (err) {
    return { ok: false, error: mongoFriendlyError(err) };
  }
}

export async function updateDeviceModel(input: {
  id: string;
  name: string;
  brandId: string;
  releaseYear: number;
}): Promise<CatalogMutationResult> {
  if (!(await assertAdminSession())) {
    return { ok: false, error: "Немає доступу." };
  }
  const parsed = catalogDeviceModelUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: firstZodIssueMessage(parsed.error) };
  }
  const { id, name, brandId, releaseYear } = parsed.data;
  try {
    await connectDB();
    const updated = await DeviceModelModel.findByIdAndUpdate(
      id,
      {
        name,
        brand: brandId,
        releaseYear,
      },
      { new: true, runValidators: true }
    ).exec();
    if (!updated) {
      return { ok: false, error: "Модель не знайдено." };
    }
    revalidateCatalogViews();
    return { ok: true };
  } catch (err) {
    return { ok: false, error: mongoFriendlyError(err) };
  }
}

export async function deleteDeviceModel(input: {
  id: string;
}): Promise<CatalogMutationResult> {
  if (!(await assertAdminSession())) {
    return { ok: false, error: "Немає доступу." };
  }
  const parsed = catalogByIdSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: firstZodIssueMessage(parsed.error) };
  }
  const { id } = parsed.data;
  try {
    await connectDB();
    const linked = await RepairServiceModel.countDocuments({
      deviceModel: id,
    }).exec();
    if (linked > 0) {
      return {
        ok: false,
        error: "Неможливо видалити: є прив'язані послуги в прайсі.",
      };
    }
    const deleted = await DeviceModelModel.findByIdAndDelete(id).exec();
    if (!deleted) {
      return { ok: false, error: "Модель не знайдено." };
    }
    revalidateCatalogViews();
    return { ok: true };
  } catch (err) {
    return { ok: false, error: mongoFriendlyError(err) };
  }
}

export async function addRepairService(input: {
  name: string;
  deviceModelId: string;
  priceUah: number;
  durationMinutes: number;
  clientSummary?: string;
  finePrint?: string;
  scopeBulletsText?: string;
  priceLinesText?: string;
  exclusionsText?: string;
}): Promise<CatalogMutationResult> {
  if (!(await assertAdminSession())) {
    return { ok: false, error: "Немає доступу." };
  }
  const parsed = catalogRepairServiceInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: firstZodIssueMessage(parsed.error) };
  }
  const {
    name,
    deviceModelId,
    priceUah,
    durationMinutes,
    clientSummary,
    finePrint,
    scopeBulletsText,
    priceLinesText,
    exclusionsText,
  } = parsed.data;
  try {
    await connectDB();
    await RepairServiceModel.create({
      name,
      deviceModel: deviceModelId,
      priceUah: priceUah,
      durationMinutes,
      clientSummary,
      finePrint,
      scopeBullets: parseBulletLines(scopeBulletsText),
      priceLineItems: parsePriceLineItems(priceLinesText),
      exclusions: parseExclusionLines(exclusionsText),
    });
    revalidateCatalogViews();
    return { ok: true };
  } catch (err) {
    return { ok: false, error: mongoFriendlyError(err) };
  }
}

export async function updateRepairService(input: {
  id: string;
  name: string;
  deviceModelId: string;
  priceUah: number;
  durationMinutes: number;
  clientSummary?: string;
  finePrint?: string;
  scopeBulletsText?: string;
  priceLinesText?: string;
  exclusionsText?: string;
}): Promise<CatalogMutationResult> {
  if (!(await assertAdminSession())) {
    return { ok: false, error: "Немає доступу." };
  }
  const parsed = catalogRepairServiceUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: firstZodIssueMessage(parsed.error) };
  }
  const {
    id,
    name,
    deviceModelId,
    priceUah,
    durationMinutes,
    clientSummary,
    finePrint,
    scopeBulletsText,
    priceLinesText,
    exclusionsText,
  } = parsed.data;
  try {
    await connectDB();
    const updated = await RepairServiceModel.findByIdAndUpdate(
      id,
      {
        name,
        deviceModel: deviceModelId,
        priceUah,
        durationMinutes,
        clientSummary,
        finePrint,
        scopeBullets: parseBulletLines(scopeBulletsText),
        priceLineItems: parsePriceLineItems(priceLinesText),
        exclusions: parseExclusionLines(exclusionsText),
      },
      { new: true, runValidators: true }
    ).exec();
    if (!updated) {
      return { ok: false, error: "Послугу не знайдено." };
    }
    revalidateCatalogViews();
    return { ok: true };
  } catch (err) {
    return { ok: false, error: mongoFriendlyError(err) };
  }
}

export async function deleteRepairService(input: {
  id: string;
}): Promise<CatalogMutationResult> {
  if (!(await assertAdminSession())) {
    return { ok: false, error: "Немає доступу." };
  }
  const parsed = catalogByIdSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: firstZodIssueMessage(parsed.error) };
  }
  const { id } = parsed.data;
  try {
    await connectDB();
    const linked = await OrderModel.countDocuments({
      serviceId: id,
    }).exec();
    if (linked > 0) {
      return {
        ok: false,
        error: "Неможливо видалити: є замовлення з цією послугою.",
      };
    }
    const deleted = await RepairServiceModel.findByIdAndDelete(id).exec();
    if (!deleted) {
      return { ok: false, error: "Послугу не знайдено." };
    }
    revalidateCatalogViews();
    return { ok: true };
  } catch (err) {
    return { ok: false, error: mongoFriendlyError(err) };
  }
}
