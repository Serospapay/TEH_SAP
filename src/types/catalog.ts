export type CatalogBrandRow = {
  id: string;
  name: string;
  logoUrl: string;
  iconName?: string;
};

export type CatalogDeviceModelRow = {
  id: string;
  name: string;
  releaseYear: number;
  brandId: string;
  brandName: string;
};

export type CatalogRepairServiceRow = {
  id: string;
  name: string;
  priceUah: number;
  durationMinutes: number;
  deviceModelId: string;
  brandName: string;
  modelName: string;
  clientSummary?: string;
  scopeBullets: string[];
  priceLineItems: { label: string; amountUah: number }[];
  exclusions: string[];
  finePrint?: string;
};

export type CatalogSnapshot = {
  brands: CatalogBrandRow[];
  deviceModels: CatalogDeviceModelRow[];
  repairServices: CatalogRepairServiceRow[];
};

export type CatalogSnapshotResult =
  | { ok: true; data: CatalogSnapshot }
  | { ok: false; error: string };

export type CatalogMutationResult =
  | { ok: true }
  | { ok: false; error: string };
