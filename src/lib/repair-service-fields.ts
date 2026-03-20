/**
 * Нормалізація полів «розгорнутого прайсу» для RepairService (каталог / сід).
 */

const MAX_BULLETS = 25;
const MAX_EXCLUSIONS = 15;
const MAX_LINE_ITEMS = 12;

export type PriceLineItemIn = { label: string; amountUah: number };

/** Рядки з переносами → список непорожніх рядків. */
export function parseBulletLines(raw: string | undefined): string[] {
  if (raw === undefined) return [];
  return raw
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .slice(0, MAX_BULLETS);
}

/** Формат рядків: «Назва | сума» або «Назва|сума» (сума в ₴). */
export function parsePriceLineItems(raw: string | undefined): PriceLineItemIn[] {
  if (raw === undefined) return [];
  const lines = raw
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  const out: PriceLineItemIn[] = [];
  for (const line of lines) {
    const pipe = line.lastIndexOf("|");
    if (pipe <= 0) continue;
    const label = line.slice(0, pipe).trim();
    const numPart = line.slice(pipe + 1).trim().replace(/\s/g, "").replace(",", ".");
    const amountUah = Number(numPart);
    if (!label || !Number.isFinite(amountUah) || amountUah < 0) continue;
    out.push({ label, amountUah: Math.round(amountUah) });
    if (out.length >= MAX_LINE_ITEMS) break;
  }
  return out;
}

export function parseExclusionLines(raw: string | undefined): string[] {
  if (raw === undefined) return [];
  return raw
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .slice(0, MAX_EXCLUSIONS);
}

export function emptyRichFields(): {
  clientSummary: undefined;
  scopeBullets: string[];
  priceLineItems: PriceLineItemIn[];
  exclusions: string[];
  finePrint: undefined;
} {
  return {
    clientSummary: undefined,
    scopeBullets: [],
    priceLineItems: [],
    exclusions: [],
    finePrint: undefined,
  };
}
