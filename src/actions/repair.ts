"use server";

import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import { BrandModel, DeviceModelModel, RepairServiceModel } from "@/models";
import type {
  BrandDto,
  BrandsActionResult,
  DeviceModelDto,
  ModelsActionResult,
  RepairServiceDto,
  ServicesActionResult,
} from "@/types/repair";

function mapBrand(doc: {
  _id: mongoose.Types.ObjectId;
  name: string;
  logoUrl: string;
  iconName?: string | null;
}): BrandDto {
  return {
    id: doc._id.toString(),
    name: doc.name,
    logoUrl: doc.logoUrl,
    ...(doc.iconName ? { iconName: doc.iconName } : {}),
  };
}

function mapDeviceModel(doc: {
  _id: mongoose.Types.ObjectId;
  name: string;
  releaseYear: number;
  brand: mongoose.Types.ObjectId;
}): DeviceModelDto {
  return {
    id: doc._id.toString(),
    name: doc.name,
    releaseYear: doc.releaseYear,
    brandId: doc.brand.toString(),
  };
}

function mapRepairService(doc: {
  _id: mongoose.Types.ObjectId;
  name: string;
  priceUah: number;
  durationMinutes: number;
  deviceModel: mongoose.Types.ObjectId;
  clientSummary?: string | null;
  scopeBullets?: string[];
  priceLineItems?: { label: string; amountUah: number }[];
  exclusions?: string[];
  finePrint?: string | null;
}): RepairServiceDto {
  const scopeBullets = Array.isArray(doc.scopeBullets) ? doc.scopeBullets : [];
  const priceLineItems = Array.isArray(doc.priceLineItems)
    ? doc.priceLineItems.map((x) => ({
        label: String(x.label),
        amountUah: Number(x.amountUah),
      }))
    : [];
  const exclusions = Array.isArray(doc.exclusions) ? doc.exclusions : [];
  const cs =
    typeof doc.clientSummary === "string" && doc.clientSummary.trim() !== ""
      ? doc.clientSummary.trim()
      : undefined;
  const fp =
    typeof doc.finePrint === "string" && doc.finePrint.trim() !== ""
      ? doc.finePrint.trim()
      : undefined;
  return {
    id: doc._id.toString(),
    name: doc.name,
    priceUah: doc.priceUah,
    durationMinutes: doc.durationMinutes,
    deviceModelId: doc.deviceModel.toString(),
    scopeBullets,
    priceLineItems,
    exclusions,
    ...(cs ? { clientSummary: cs } : {}),
    ...(fp ? { finePrint: fp } : {}),
  };
}

export async function getBrands(): Promise<BrandsActionResult> {
  try {
    await connectDB();
    const rows = await BrandModel.find()
      .sort({ name: 1 })
      .lean()
      .exec();
    const data: BrandDto[] = rows.map((d) =>
      mapBrand({
        _id: d._id as mongoose.Types.ObjectId,
        name: d.name,
        logoUrl: d.logoUrl,
        iconName: d.iconName,
      })
    );
    return { ok: true, data };
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "Не вдалося завантажити бренди";
    return { ok: false, message };
  }
}

export async function getModelsByBrand(
  brandId: string
): Promise<ModelsActionResult> {
  try {
    if (!mongoose.Types.ObjectId.isValid(brandId)) {
      return { ok: false, message: "Невірний ідентифікатор бренду" };
    }
    await connectDB();
    const bid = new mongoose.Types.ObjectId(brandId);
    const rows = await DeviceModelModel.find({ brand: bid })
      .sort({ name: 1 })
      .lean()
      .exec();
    const data: DeviceModelDto[] = rows.map((d) =>
      mapDeviceModel({
        _id: d._id as mongoose.Types.ObjectId,
        name: d.name,
        releaseYear: d.releaseYear,
        brand: d.brand as mongoose.Types.ObjectId,
      })
    );
    return { ok: true, data };
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "Не вдалося завантажити моделі";
    return { ok: false, message };
  }
}

export async function getServicesByModel(
  modelId: string
): Promise<ServicesActionResult> {
  try {
    if (!mongoose.Types.ObjectId.isValid(modelId)) {
      return { ok: false, message: "Невірний ідентифікатор моделі" };
    }
    await connectDB();
    const mid = new mongoose.Types.ObjectId(modelId);
    const rows = await RepairServiceModel.find({ deviceModel: mid })
      .sort({ name: 1 })
      .lean()
      .exec();
    const data: RepairServiceDto[] = rows.map((d) =>
      mapRepairService({
        _id: d._id as mongoose.Types.ObjectId,
        name: d.name,
        priceUah: d.priceUah,
        durationMinutes: d.durationMinutes,
        deviceModel: d.deviceModel as mongoose.Types.ObjectId,
      })
    );
    return { ok: true, data };
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "Не вдалося завантажити послуги";
    return { ok: false, message };
  }
}
