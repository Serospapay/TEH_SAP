/** DTO для клієнта (серіалізовані з Server Actions) */

export interface BrandDto {
  id: string;
  name: string;
  logoUrl: string;
  iconName?: string;
}

export interface DeviceModelDto {
  id: string;
  name: string;
  releaseYear: number;
  brandId: string;
}

export interface RepairServicePriceLineDto {
  label: string;
  amountUah: number;
}

/** Повний опис послуги для калькулятора / кошика */
export interface RepairServiceDto {
  id: string;
  name: string;
  priceUah: number;
  durationMinutes: number;
  deviceModelId: string;
  clientSummary?: string;
  scopeBullets: string[];
  priceLineItems: RepairServicePriceLineDto[];
  exclusions: string[];
  finePrint?: string;
}

export type BrandsActionResult =
  | { ok: true; data: BrandDto[] }
  | { ok: false; message: string };

export type ModelsActionResult =
  | { ok: true; data: DeviceModelDto[] }
  | { ok: false; message: string };

export type ServicesActionResult =
  | { ok: true; data: RepairServiceDto[] }
  | { ok: false; message: string };
