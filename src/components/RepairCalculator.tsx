"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ArrowLeft, Check, Smartphone, Wrench } from "lucide-react";
import { CheckoutForm } from "@/components/CheckoutForm";
import { RepairServicePriceBreakdown } from "@/components/RepairServicePriceBreakdown";
import { Skeleton } from "@/components/Skeleton";
import {
  getBrands,
  getModelsByBrand,
  getServicesByModel,
} from "@/actions/repair";
import type {
  BrandDto,
  DeviceModelDto,
  RepairServiceDto,
} from "@/types/repair";

const STEPS = [
  { n: 1, label: "Бренд" },
  { n: 2, label: "Модель" },
  { n: 3, label: "Послуга" },
  { n: 4, label: "Підсумок" },
] as const;

function formatUah(value: number): string {
  return new Intl.NumberFormat("uk-UA", {
    style: "currency",
    currency: "UAH",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} хв`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} год` : `${h} год ${m} хв`;
}

export function RepairCalculator() {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedBrand, setSelectedBrand] = useState<BrandDto | null>(null);
  const [selectedModel, setSelectedModel] = useState<DeviceModelDto | null>(
    null
  );
  const [selectedService, setSelectedService] =
    useState<RepairServiceDto | null>(null);

  const [brands, setBrands] = useState<BrandDto[]>([]);
  const [models, setModels] = useState<DeviceModelDto[]>([]);
  const [services, setServices] = useState<RepairServiceDto[]>([]);

  const [brandsLoading, setBrandsLoading] = useState(true);
  const [brandsError, setBrandsError] = useState<string | null>(null);
  const [modelsLoading, setModelsLoading] = useState(false);
  const [servicesLoading, setServicesLoading] = useState(false);

  const loadBrands = useCallback(async () => {
    setBrandsLoading(true);
    setBrandsError(null);
    try {
      const res = await getBrands();
      if (!res.ok) {
        setBrandsError(res.message);
        setBrands([]);
        return;
      }
      setBrands(res.data);
    } catch (e) {
      const msg =
        e instanceof Error ? e.message : "Помилка завантаження брендів.";
      setBrandsError(msg);
      setBrands([]);
    } finally {
      setBrandsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBrands();
  }, [loadBrands]);

  useEffect(() => {
    if (!selectedBrand) {
      setModels([]);
      return;
    }
    let cancelled = false;
    (async () => {
      setModelsLoading(true);
      try {
        const res = await getModelsByBrand(selectedBrand.id);
        if (cancelled) return;
        if (!res.ok) {
          toast.error(res.message);
          setModels([]);
          return;
        }
        setModels(res.data);
      } catch (e) {
        if (cancelled) return;
        toast.error(
          e instanceof Error ? e.message : "Помилка завантаження моделей."
        );
        setModels([]);
      } finally {
        if (!cancelled) setModelsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [selectedBrand]);

  useEffect(() => {
    if (!selectedModel) {
      setServices([]);
      return;
    }
    let cancelled = false;
    (async () => {
      setServicesLoading(true);
      try {
        const res = await getServicesByModel(selectedModel.id);
        if (cancelled) return;
        if (!res.ok) {
          toast.error(res.message);
          setServices([]);
          return;
        }
        setServices(res.data);
      } catch (e) {
        if (cancelled) return;
        toast.error(
          e instanceof Error ? e.message : "Помилка завантаження послуг."
        );
        setServices([]);
      } finally {
        if (!cancelled) setServicesLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [selectedModel]);

  const selectBrand = useCallback((b: BrandDto) => {
    setSelectedBrand(b);
    setSelectedModel(null);
    setSelectedService(null);
    setStep(2);
  }, []);

  const selectModel = useCallback((m: DeviceModelDto) => {
    setSelectedModel(m);
    setSelectedService(null);
    setStep(3);
  }, []);

  const selectService = useCallback((s: RepairServiceDto) => {
    setSelectedService(s);
    setStep(4);
  }, []);

  const goBack = useCallback(() => {
    if (step === 2) {
      setStep(1);
      setSelectedBrand(null);
      setSelectedModel(null);
      setSelectedService(null);
    } else if (step === 3) {
      setStep(2);
      setSelectedModel(null);
      setSelectedService(null);
    } else if (step === 4) {
      setStep(3);
      setSelectedService(null);
    }
  }, [step]);

  const handleCheckoutCancel = useCallback(() => {
    setStep(3);
    setSelectedService(null);
  }, []);

  const currentStepMeta = STEPS[step - 1];

  return (
    <section className="w-full" aria-labelledby="calc-heading">
      <p id="calc-step-live" className="sr-only" aria-live="polite" aria-atomic="true">
        Крок {step} з 4: {currentStepMeta?.label ?? ""}
      </p>

      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br from-sky-600 to-cyan-600 text-white shadow-md shadow-sky-600/25">
            <Wrench className="h-5 w-5" aria-hidden />
          </span>
          <div>
            <h2
              id="calc-heading"
              className="text-lg font-semibold tracking-tight text-stone-900 sm:text-xl"
            >
              Калькулятор ремонту
            </h2>
            <p className="text-sm text-stone-600">
              Оберіть пристрій і послугу — отримаєте орієнтовну суму та розбивку, за що
              ви платите
            </p>
          </div>
        </div>

        <ol
          className="flex flex-wrap items-center gap-2 sm:justify-end"
          aria-label={`Кроки калькулятора, зараз крок ${step} з 4`}
        >
          {STEPS.map((s, i) => {
            const active = step === s.n;
            const done = step > s.n;
            return (
              <li
                key={s.n}
                className="flex items-center gap-2"
                aria-current={active ? "step" : undefined}
              >
                {i > 0 && (
                  <span
                    className="hidden h-px w-4 bg-stone-200 sm:block"
                    aria-hidden
                  />
                )}
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? "border-transparent bg-gradient-to-r from-sky-600 to-cyan-600 text-white shadow-md shadow-sky-600/25"
                      : done
                        ? "border-sky-200 bg-sky-100 text-sky-950"
                        : "border-stone-200 bg-stone-50 text-stone-500"
                  }`}
                >
                  {done ? (
                    <Check className="h-3.5 w-3.5" aria-hidden />
                  ) : (
                    <span className="tabular-nums">{s.n}</span>
                  )}
                  <span className="hidden sm:inline">{s.label}</span>
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="mb-6 rounded-xl border border-sky-100 bg-sky-50/80 px-4 py-3 text-sm leading-relaxed text-stone-700 shadow-sm">
        <strong className="font-semibold text-sky-950">Орієнтовна ціна.</strong>{" "}
        Підсумок у калькуляторі відповідає прайсу для обраної моделі; після огляду
        майстер може уточнити вартість, якщо потрібні додаткові роботи.
      </div>

      {step > 1 && (
        <div className="mb-6">
          <button
            type="button"
            onClick={goBack}
            className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm font-medium text-stone-700 transition hover:border-stone-300 hover:bg-stone-50/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-800 focus-visible:ring-offset-2 active:bg-stone-100"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Назад
          </button>
        </div>
      )}

      <div key={step} className="animate-fade-in">
      {/* Крок 1: бренди */}
      {step === 1 && (
        <div className="space-y-4">
          <h3 className="text-base font-medium text-stone-900">
            Оберіть бренд
          </h3>
          {brandsLoading ? (
            <div
              className="grid grid-cols-1 gap-3 sm:grid-cols-2"
              aria-busy
              aria-label="Завантаження брендів"
            >
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="flex min-h-[72px] items-center gap-4 rounded-xl border border-stone-200 bg-white p-4 shadow-sm"
                >
                  <Skeleton className="h-14 w-14 shrink-0 rounded-lg" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <Skeleton className="h-5 w-[58%] rounded" />
                    <Skeleton className="h-3 w-[40%] rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : brandsError ? (
            <div className="space-y-3 rounded-xl border border-red-200 bg-red-50/90 px-4 py-4 text-sm text-red-950 shadow-sm">
              <p className="font-medium leading-snug">{brandsError}</p>
              <button
                type="button"
                onClick={() => void loadBrands()}
                disabled={brandsLoading}
                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-red-300/80 bg-white px-4 text-sm font-semibold text-red-900 shadow-sm transition hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Спробувати знову
              </button>
            </div>
          ) : brands.length === 0 ? (
            <div className="rounded-xl border border-amber-200/90 bg-amber-50/90 px-4 py-4 text-sm text-amber-950 shadow-sm">
              <p className="font-semibold text-amber-950">
                У базі ще немає брендів
              </p>
              <p className="mt-2 leading-relaxed text-amber-950/95">
                Це не помилка верстки: колекція{" "}
                <code className="rounded bg-amber-100/90 px-1 py-0.5 text-xs">
                  brands
                </code>{" "}
                порожня. Потрібен локальний MongoDB і початкові дані.
              </p>
              <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-amber-950/90">
                <li>Запустіть MongoDB (типово порт 27017).</li>
                <li>
                  У корені проєкту виконайте:{" "}
                  <code className="rounded bg-amber-100/90 px-1 py-0.5 text-xs">
                    npm run seed
                  </code>
                </li>
                <li>Оновіть сторінку або натисніть кнопку нижче.</li>
              </ol>
              <button
                type="button"
                onClick={() => void loadBrands()}
                disabled={brandsLoading}
                className="mt-4 inline-flex min-h-11 items-center justify-center rounded-lg bg-gradient-to-r from-sky-600 to-cyan-600 px-4 text-sm font-semibold text-white shadow-md transition hover:from-sky-700 hover:to-cyan-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Оновити список брендів
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {brands.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => selectBrand(b)}
                  className="group flex min-h-[72px] items-center gap-4 rounded-xl border border-stone-200 bg-white p-4 text-left shadow-sm transition hover:border-brand-200 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-800 focus-visible:ring-offset-2 active:scale-[0.99]"
                >
                  <span className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-stone-50 ring-1 ring-stone-100">
                    <Image
                      src={b.logoUrl}
                      alt=""
                      width={48}
                      height={48}
                      unoptimized
                      className="max-h-12 max-w-12 object-contain p-1"
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-stone-900 group-hover:text-stone-950">
                      {b.name}
                    </span>
                    <span className="mt-0.5 block text-xs text-stone-500">
                      Смартфони та аксесуари
                    </span>
                  </span>
                  <Smartphone
                    className="h-5 w-5 shrink-0 text-stone-300 transition group-hover:text-stone-500"
                    aria-hidden
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Крок 2: моделі */}
      {step === 2 && selectedBrand && (
        <div className="space-y-4">
          <h3 className="text-base font-medium text-stone-900">
            Оберіть модель{" "}
            <span className="font-normal text-stone-500">
              — {selectedBrand.name}
            </span>
          </h3>
          {modelsLoading ? (
            <div
              className="grid grid-cols-1 gap-2 sm:grid-cols-2"
              aria-busy
              aria-label="Завантаження моделей"
            >
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="min-h-12 rounded-xl border border-stone-200 bg-white px-4 py-3 shadow-sm"
                >
                  <Skeleton className="h-4 w-[70%] rounded" />
                  <Skeleton className="mt-3 h-3 w-[35%] rounded" />
                </div>
              ))}
            </div>
          ) : models.length === 0 ? (
            <p className="text-sm text-stone-600">
              Для цього бренду ще немає моделей у каталозі.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {models.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => selectModel(m)}
                  className="min-h-12 rounded-xl border border-stone-200 bg-white px-4 py-3 text-left text-sm font-medium text-stone-900 shadow-sm transition hover:border-brand-200 hover:bg-brand-50/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-800 focus-visible:ring-offset-2 active:scale-[0.99]"
                >
                  <span className="block">{m.name}</span>
                  <span className="mt-1 block text-xs font-normal text-stone-500">
                    Рік: {m.releaseYear}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Крок 3: послуги */}
      {step === 3 && selectedBrand && selectedModel && (
        <div className="space-y-4">
          <h3 className="text-base font-medium text-stone-900">
            Оберіть вид ремонту
          </h3>
          <p className="text-sm text-stone-500">
            {selectedBrand.name} · {selectedModel.name}
          </p>
          {servicesLoading ? (
            <ul
              className="divide-y divide-stone-100 overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm"
              aria-busy
              aria-label="Завантаження послуг"
            >
              {Array.from({ length: 5 }).map((_, i) => (
                <li key={i} className="px-4 py-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <Skeleton className="h-5 w-[55%] min-w-0 rounded sm:max-w-[60%]" />
                    <div className="flex flex-wrap items-baseline gap-3 sm:justify-end">
                      <Skeleton className="h-8 w-24 rounded-lg" />
                      <Skeleton className="h-4 w-16 rounded" />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : services.length === 0 ? (
            <p className="text-sm text-stone-600">
              Для цієї моделі ще немає послуг у каталозі.
            </p>
          ) : (
            <ul className="divide-y divide-stone-100 overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
              {services.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => selectService(s)}
                    className="flex min-h-14 w-full flex-col gap-2 px-4 py-4 text-left transition hover:bg-brand-50/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-800 sm:flex-row sm:items-start sm:justify-between active:bg-stone-100"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium text-stone-900">
                        {s.name}
                      </span>
                      {s.clientSummary ? (
                        <span className="mt-1 line-clamp-2 block text-xs leading-relaxed text-stone-600">
                          {s.clientSummary}
                        </span>
                      ) : null}
                    </span>
                    <span className="flex shrink-0 flex-wrap items-baseline gap-3 sm:justify-end">
                      <span className="text-lg font-semibold tabular-nums text-stone-900">
                        {formatUah(s.priceUah)}
                      </span>
                      <span className="text-sm text-stone-500">
                        {formatDuration(s.durationMinutes)}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Крок 4: підсумок */}
      {step === 4 &&
        selectedBrand &&
        selectedModel &&
        selectedService && (
          <div className="space-y-6">
            <h3 className="text-base font-medium text-stone-900">
              Підсумок розрахунку
            </h3>
            <RepairServicePriceBreakdown
              serviceName={selectedService.name}
              priceUah={selectedService.priceUah}
              durationMinutes={selectedService.durationMinutes}
              contextLabel={`${selectedBrand.name} · ${selectedModel.name} (${selectedModel.releaseYear})`}
              clientSummary={selectedService.clientSummary}
              scopeBullets={selectedService.scopeBullets}
              priceLineItems={selectedService.priceLineItems}
              exclusions={selectedService.exclusions}
              finePrint={selectedService.finePrint}
            />

            <CheckoutForm
              variant="slate"
              selectedService={{
                id: selectedService.id,
                name: selectedService.name,
                priceUah: selectedService.priceUah,
                durationMinutes: selectedService.durationMinutes,
              }}
              onCancel={handleCheckoutCancel}
            />
          </div>
        )}
      </div>
    </section>
  );
}
