"use client";

import { useCallback, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  addBrand,
  addDeviceModel,
  addRepairService,
  deleteBrand,
  deleteDeviceModel,
  deleteRepairService,
  updateBrand,
  updateDeviceModel,
  updateRepairService,
} from "@/actions/catalog";
import type {
  CatalogBrandRow,
  CatalogDeviceModelRow,
  CatalogRepairServiceRow,
  CatalogSnapshot,
} from "@/types/catalog";

type TabId = "brands" | "models" | "services";

const tabs: { id: TabId; label: string }[] = [
  { id: "brands", label: "Бренди" },
  { id: "models", label: "Моделі" },
  { id: "services", label: "Послуги" },
];

const th =
  "border-b border-stone-200 bg-stone-50 px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-stone-600";
const td = "border-b border-stone-100 px-3 py-3 text-sm text-stone-800";
const inputClass =
  "mt-1 w-full min-h-11 rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 shadow-sm outline-none transition focus:border-brand-700 focus:ring-2 focus:ring-brand-700/25";
const labelClass = "block text-sm font-medium text-stone-700";
const btnPrimary =
  "inline-flex min-h-11 items-center justify-center rounded-lg bg-brand-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-800 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";
const btnGhost =
  "inline-flex min-h-10 items-center justify-center rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm font-medium text-stone-800 transition hover:bg-stone-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-800 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";
const btnDanger =
  "inline-flex min-h-10 items-center justify-center rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-800 transition hover:bg-red-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";

export function CatalogClient({ initial }: { initial: CatalogSnapshot }) {
  const router = useRouter();
  const [tab, setTab] = useState<TabId>("brands");

  const [brandBusy, setBrandBusy] = useState(false);
  const [modelBusy, setModelBusy] = useState(false);
  const [serviceBusy, setServiceBusy] = useState(false);
  const [rowBusy, setRowBusy] = useState<string | null>(null);

  const [editBrand, setEditBrand] = useState<CatalogBrandRow | null>(null);
  const [editModel, setEditModel] = useState<CatalogDeviceModelRow | null>(
    null
  );
  const [editService, setEditService] =
    useState<CatalogRepairServiceRow | null>(null);

  const brandsSorted = useMemo(
    () => [...initial.brands].sort((a, b) => a.name.localeCompare(b.name, "uk")),
    [initial.brands]
  );
  const modelsSorted = useMemo(
    () =>
      [...initial.deviceModels].sort((a, b) =>
        `${a.brandName} ${a.name}`.localeCompare(
          `${b.brandName} ${b.name}`,
          "uk"
        )
      ),
    [initial.deviceModels]
  );
  const servicesSorted = useMemo(
    () =>
      [...initial.repairServices].sort((a, b) =>
        `${a.brandName} ${a.modelName} ${a.name}`.localeCompare(
          `${b.brandName} ${b.modelName} ${b.name}`,
          "uk"
        )
      ),
    [initial.repairServices]
  );

  const refresh = useCallback(() => {
    router.refresh();
  }, [router]);

  async function onAddBrand(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBrandBusy(true);
    try {
      const fd = new FormData(e.currentTarget);
      const r = await addBrand({
        name: String(fd.get("name") ?? ""),
        logoUrl: String(fd.get("logoUrl") ?? ""),
        iconName: String(fd.get("iconName") ?? "").trim() || undefined,
      });
      if (!r.ok) {
        toast.error(r.error);
        return;
      }
      e.currentTarget.reset();
      toast.success("Бренд додано.");
      refresh();
    } finally {
      setBrandBusy(false);
    }
  }

  async function onUpdateBrand(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editBrand) return;
    setBrandBusy(true);
    try {
      const fd = new FormData(e.currentTarget);
      const r = await updateBrand({
        id: editBrand.id,
        name: String(fd.get("name") ?? ""),
        logoUrl: String(fd.get("logoUrl") ?? ""),
        iconName: String(fd.get("iconName") ?? ""),
      });
      if (!r.ok) {
        toast.error(r.error);
        return;
      }
      setEditBrand(null);
      toast.success("Бренд оновлено.");
      refresh();
    } finally {
      setBrandBusy(false);
    }
  }

  async function onDeleteBrand(id: string) {
    if (
      !window.confirm(
        "Видалити бренд? Цю дію неможливо скасувати (якщо немає прив’язаних моделей)."
      )
    ) {
      return;
    }
    setRowBusy(id);
    try {
      const r = await deleteBrand({ id });
      if (!r.ok) {
        toast.error(r.error);
        return;
      }
      toast.success("Бренд видалено.");
      refresh();
    } finally {
      setRowBusy(null);
    }
  }

  async function onAddModel(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setModelBusy(true);
    try {
      const fd = new FormData(e.currentTarget);
      const r = await addDeviceModel({
        name: String(fd.get("name") ?? ""),
        brandId: String(fd.get("brandId") ?? ""),
        releaseYear: Number(fd.get("releaseYear")),
      });
      if (!r.ok) {
        toast.error(r.error);
        return;
      }
      e.currentTarget.reset();
      toast.success("Модель додано.");
      refresh();
    } finally {
      setModelBusy(false);
    }
  }

  async function onUpdateModel(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editModel) return;
    setModelBusy(true);
    try {
      const fd = new FormData(e.currentTarget);
      const r = await updateDeviceModel({
        id: editModel.id,
        name: String(fd.get("name") ?? ""),
        brandId: String(fd.get("brandId") ?? ""),
        releaseYear: Number(fd.get("releaseYear")),
      });
      if (!r.ok) {
        toast.error(r.error);
        return;
      }
      setEditModel(null);
      toast.success("Модель оновлено.");
      refresh();
    } finally {
      setModelBusy(false);
    }
  }

  async function onDeleteModel(id: string) {
    if (
      !window.confirm(
        "Видалити модель? (Якщо є послуги в прайсі — видалення буде заблоковано.)"
      )
    ) {
      return;
    }
    setRowBusy(id);
    try {
      const r = await deleteDeviceModel({ id });
      if (!r.ok) {
        toast.error(r.error);
        return;
      }
      toast.success("Модель видалено.");
      refresh();
    } finally {
      setRowBusy(null);
    }
  }

  async function onAddService(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setServiceBusy(true);
    try {
      const fd = new FormData(e.currentTarget);
      const r = await addRepairService({
        name: String(fd.get("name") ?? ""),
        deviceModelId: String(fd.get("deviceModelId") ?? ""),
        priceUah: Number(fd.get("priceUah")),
        durationMinutes: Number(fd.get("durationMinutes")),
        clientSummary: String(fd.get("clientSummary") ?? "").trim() || undefined,
        finePrint: String(fd.get("finePrint") ?? "").trim() || undefined,
        scopeBulletsText: String(fd.get("scopeBulletsText") ?? ""),
        priceLinesText: String(fd.get("priceLinesText") ?? ""),
        exclusionsText: String(fd.get("exclusionsText") ?? ""),
      });
      if (!r.ok) {
        toast.error(r.error);
        return;
      }
      e.currentTarget.reset();
      toast.success("Послугу додано.");
      refresh();
    } finally {
      setServiceBusy(false);
    }
  }

  async function onUpdateService(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editService) return;
    setServiceBusy(true);
    try {
      const fd = new FormData(e.currentTarget);
      const r = await updateRepairService({
        id: editService.id,
        name: String(fd.get("name") ?? ""),
        deviceModelId: String(fd.get("deviceModelId") ?? ""),
        priceUah: Number(fd.get("priceUah")),
        durationMinutes: Number(fd.get("durationMinutes")),
        clientSummary: String(fd.get("clientSummary") ?? "").trim() || undefined,
        finePrint: String(fd.get("finePrint") ?? "").trim() || undefined,
        scopeBulletsText: String(fd.get("scopeBulletsText") ?? ""),
        priceLinesText: String(fd.get("priceLinesText") ?? ""),
        exclusionsText: String(fd.get("exclusionsText") ?? ""),
      });
      if (!r.ok) {
        toast.error(r.error);
        return;
      }
      setEditService(null);
      toast.success("Послугу оновлено.");
      refresh();
    } finally {
      setServiceBusy(false);
    }
  }

  async function onDeleteService(id: string) {
    if (
      !window.confirm(
        "Видалити послугу? (Якщо є замовлення з цією послугою — видалення буде заблоковано.)"
      )
    ) {
      return;
    }
    setRowBusy(id);
    try {
      const r = await deleteRepairService({ id });
      if (!r.ok) {
        toast.error(r.error);
        return;
      }
      toast.success("Послугу видалено.");
      refresh();
    } finally {
      setRowBusy(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 border-b border-stone-200 pb-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={
              tab === t.id
                ? "inline-flex min-h-10 items-center rounded-lg bg-brand-950 px-4 py-2 text-sm font-semibold text-white"
                : "inline-flex min-h-10 items-center rounded-lg border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-800 hover:bg-stone-50"
            }
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "brands" ? (
        <section aria-labelledby="brands-heading" className="space-y-6">
          <h2 id="brands-heading" className="sr-only">
            Бренди
          </h2>
          <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm sm:p-6">
            <h3 className="text-base font-semibold text-stone-900">
              Додати бренд
            </h3>
            <form className="mt-4 grid gap-4 sm:grid-cols-2" onSubmit={onAddBrand}>
              <div className="sm:col-span-2">
                <label className={labelClass} htmlFor="brand-name">
                  Назва
                </label>
                <input
                  id="brand-name"
                  name="name"
                  required
                  className={inputClass}
                  placeholder="Наприклад, Apple"
                  disabled={brandBusy}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass} htmlFor="brand-logo">
                  URL логотипу
                </label>
                <input
                  id="brand-logo"
                  name="logoUrl"
                  type="url"
                  required
                  className={inputClass}
                  placeholder="https://..."
                  disabled={brandBusy}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass} htmlFor="brand-icon">
                  Іконка (опційно)
                </label>
                <input
                  id="brand-icon"
                  name="iconName"
                  className={inputClass}
                  placeholder="Lucide icon name"
                  disabled={brandBusy}
                />
              </div>
              <div>
                <button type="submit" className={btnPrimary} disabled={brandBusy}>
                  {brandBusy ? "Збереження…" : "Додати бренд"}
                </button>
              </div>
            </form>
          </div>

          <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white shadow-sm">
            <table className="min-w-full border-collapse">
              <thead>
                <tr>
                  <th className={th}>Назва</th>
                  <th className={th}>Логотип</th>
                  <th className={th}>Іконка</th>
                  <th className={`${th} text-right`}>Дії</th>
                </tr>
              </thead>
              <tbody>
                {brandsSorted.length === 0 ? (
                  <tr>
                    <td className={td} colSpan={4}>
                      Поки що немає брендів. Додайте перший запис вище.
                    </td>
                  </tr>
                ) : (
                  brandsSorted.map((b) => (
                    <tr key={b.id}>
                      <td className={`${td} font-medium`}>{b.name}</td>
                      <td className={td}>
                        <span className="line-clamp-2 break-all text-stone-600">
                          {b.logoUrl}
                        </span>
                      </td>
                      <td className={td}>{b.iconName ?? "—"}</td>
                      <td className={`${td} text-right`}>
                        <div className="flex flex-wrap justify-end gap-2">
                          <button
                            type="button"
                            className={btnGhost}
                            disabled={rowBusy === b.id}
                            onClick={() => setEditBrand(b)}
                          >
                            Редагувати
                          </button>
                          <button
                            type="button"
                            className={btnDanger}
                            disabled={rowBusy === b.id}
                            onClick={() => void onDeleteBrand(b.id)}
                          >
                            {rowBusy === b.id ? "…" : "Видалити"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {tab === "models" ? (
        <section aria-labelledby="models-heading" className="space-y-6">
          <h2 id="models-heading" className="sr-only">
            Моделі
          </h2>
          <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm sm:p-6">
            <h3 className="text-base font-semibold text-stone-900">
              Додати модель
            </h3>
            {brandsSorted.length === 0 ? (
              <p className="mt-3 text-sm text-stone-600">
                Спочатку додайте хоча б один бренд у вкладці «Бренди».
              </p>
            ) : (
              <form
                className="mt-4 grid gap-4 sm:grid-cols-2"
                onSubmit={onAddModel}
              >
                <div className="sm:col-span-2">
                  <label className={labelClass} htmlFor="model-brand">
                    Бренд
                  </label>
                  <select
                    id="model-brand"
                    name="brandId"
                    required
                    className={inputClass}
                    disabled={modelBusy}
                    defaultValue=""
                  >
                    <option value="" disabled>
                      Оберіть бренд
                    </option>
                    {brandsSorted.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass} htmlFor="model-name">
                    Модель
                  </label>
                  <input
                    id="model-name"
                    name="name"
                    required
                    className={inputClass}
                    placeholder="Наприклад, iPhone 15"
                    disabled={modelBusy}
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="model-year">
                    Рік випуску
                  </label>
                  <input
                    id="model-year"
                    name="releaseYear"
                    type="number"
                    required
                    min={1990}
                    max={2035}
                    className={inputClass}
                    defaultValue={2024}
                    disabled={modelBusy}
                  />
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className={btnPrimary}
                    disabled={modelBusy}
                  >
                    {modelBusy ? "Збереження…" : "Додати модель"}
                  </button>
                </div>
              </form>
            )}
          </div>

          <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white shadow-sm">
            <table className="min-w-full border-collapse">
              <thead>
                <tr>
                  <th className={th}>Бренд</th>
                  <th className={th}>Модель</th>
                  <th className={th}>Рік</th>
                  <th className={`${th} text-right`}>Дії</th>
                </tr>
              </thead>
              <tbody>
                {modelsSorted.length === 0 ? (
                  <tr>
                    <td className={td} colSpan={4}>
                      Немає моделей. Додайте записи або виконайте сід бази.
                    </td>
                  </tr>
                ) : (
                  modelsSorted.map((m) => (
                    <tr key={m.id}>
                      <td className={td}>{m.brandName}</td>
                      <td className={`${td} font-medium`}>{m.name}</td>
                      <td className={td}>{m.releaseYear}</td>
                      <td className={`${td} text-right`}>
                        <div className="flex flex-wrap justify-end gap-2">
                          <button
                            type="button"
                            className={btnGhost}
                            disabled={rowBusy === m.id}
                            onClick={() => setEditModel(m)}
                          >
                            Редагувати
                          </button>
                          <button
                            type="button"
                            className={btnDanger}
                            disabled={rowBusy === m.id}
                            onClick={() => void onDeleteModel(m.id)}
                          >
                            {rowBusy === m.id ? "…" : "Видалити"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {tab === "services" ? (
        <section aria-labelledby="services-heading" className="space-y-6">
          <h2 id="services-heading" className="sr-only">
            Послуги
          </h2>
          <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm sm:p-6">
            <h3 className="text-base font-semibold text-stone-900">
              Додати послугу
            </h3>
            {modelsSorted.length === 0 ? (
              <p className="mt-3 text-sm text-stone-600">
                Спочатку додайте модель пристрою у вкладці «Моделі».
              </p>
            ) : (
              <form
                className="mt-4 grid gap-4 sm:grid-cols-2"
                onSubmit={onAddService}
              >
                <div className="sm:col-span-2">
                  <label className={labelClass} htmlFor="svc-model">
                    Модель пристрою
                  </label>
                  <select
                    id="svc-model"
                    name="deviceModelId"
                    required
                    className={inputClass}
                    disabled={serviceBusy}
                    defaultValue=""
                  >
                    <option value="" disabled>
                      Оберіть модель
                    </option>
                    {modelsSorted.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.brandName} — {m.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass} htmlFor="svc-name">
                    Назва послуги / поломки
                  </label>
                  <input
                    id="svc-name"
                    name="name"
                    required
                    className={inputClass}
                    placeholder="Наприклад, Заміна дисплея"
                    disabled={serviceBusy}
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="svc-price">
                    Ціна, ₴
                  </label>
                  <input
                    id="svc-price"
                    name="priceUah"
                    type="number"
                    required
                    min={0}
                    step={1}
                    className={inputClass}
                    disabled={serviceBusy}
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="svc-duration">
                    Тривалість, хв
                  </label>
                  <input
                    id="svc-duration"
                    name="durationMinutes"
                    type="number"
                    required
                    min={1}
                    className={inputClass}
                    disabled={serviceBusy}
                  />
                </div>
                <details className="sm:col-span-2 rounded-xl border border-stone-200 bg-stone-50/60 p-4 open:bg-white">
                  <summary className="cursor-pointer list-none text-sm font-semibold text-stone-900 [&::-webkit-details-marker]:hidden">
                    Розширений опис для клієнта (прайс) — необов&apos;язково
                  </summary>
                  <div className="mt-4 space-y-4">
                    <div>
                      <label className={labelClass} htmlFor="svc-client-summary">
                        Короткий опис для клієнта
                      </label>
                      <textarea
                        id="svc-client-summary"
                        name="clientSummary"
                        rows={2}
                        className={inputClass}
                        placeholder="Навіщо ця послуга і що саме робимо"
                        disabled={serviceBusy}
                      />
                    </div>
                    <div>
                      <label className={labelClass} htmlFor="svc-scope">
                        Що входить у вартість — по рядках
                      </label>
                      <textarea
                        id="svc-scope"
                        name="scopeBulletsText"
                        rows={4}
                        className={inputClass}
                        placeholder="Кожен рядок — окремий пункт списку"
                        disabled={serviceBusy}
                      />
                    </div>
                    <div>
                      <label className={labelClass} htmlFor="svc-price-lines">
                        Розбивка суми
                      </label>
                      <textarea
                        id="svc-price-lines"
                        name="priceLinesText"
                        rows={3}
                        className={inputClass}
                        placeholder="Наприклад: Запчастина OLED | 5200&#10;Робота та тест | 2290"
                        disabled={serviceBusy}
                      />
                      <p className="mt-1 text-xs text-stone-500">
                        Формат: «Назва | сума в ₴». Сума по рядках може орієнтовно
                        відрізнятися від підсумку в прайсі.
                      </p>
                    </div>
                    <div>
                      <label className={labelClass} htmlFor="svc-excl">
                        Не входить у вартість — по рядках
                      </label>
                      <textarea
                        id="svc-excl"
                        name="exclusionsText"
                        rows={3}
                        className={inputClass}
                        placeholder="Що клієнт оплачує окремо або що може знадобитися додатково"
                        disabled={serviceBusy}
                      />
                    </div>
                    <div>
                      <label className={labelClass} htmlFor="svc-fine">
                        Застереження / гарантія
                      </label>
                      <textarea
                        id="svc-fine"
                        name="finePrint"
                        rows={2}
                        className={inputClass}
                        placeholder="Умови гарантії, уточнення по запчастинах"
                        disabled={serviceBusy}
                      />
                    </div>
                  </div>
                </details>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className={btnPrimary}
                    disabled={serviceBusy}
                  >
                    {serviceBusy ? "Збереження…" : "Додати послугу"}
                  </button>
                </div>
              </form>
            )}
          </div>

          <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white shadow-sm">
            <table className="min-w-full border-collapse">
              <thead>
                <tr>
                  <th className={th}>Модель</th>
                  <th className={th}>Послуга</th>
                  <th className={th}>Ціна</th>
                  <th className={th}>Час</th>
                  <th className={`${th} text-right`}>Дії</th>
                </tr>
              </thead>
              <tbody>
                {servicesSorted.length === 0 ? (
                  <tr>
                    <td className={td} colSpan={5}>
                      Немає послуг у прайсі.
                    </td>
                  </tr>
                ) : (
                  servicesSorted.map((s) => (
                    <tr key={s.id}>
                      <td className={td}>
                        <span className="text-stone-600">{s.brandName}</span>{" "}
                        <span className="font-medium text-stone-900">
                          {s.modelName}
                        </span>
                      </td>
                      <td className={`${td} font-medium`}>{s.name}</td>
                      <td className={td}>{s.priceUah} ₴</td>
                      <td className={td}>{s.durationMinutes} хв</td>
                      <td className={`${td} text-right`}>
                        <div className="flex flex-wrap justify-end gap-2">
                          <button
                            type="button"
                            className={btnGhost}
                            disabled={rowBusy === s.id}
                            onClick={() => setEditService(s)}
                          >
                            Редагувати
                          </button>
                          <button
                            type="button"
                            className={btnDanger}
                            disabled={rowBusy === s.id}
                            onClick={() => void onDeleteService(s.id)}
                          >
                            {rowBusy === s.id ? "…" : "Видалити"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {editBrand ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-brand-title"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-stone-200 bg-white p-6 shadow-xl">
            <h3
              id="edit-brand-title"
              className="text-lg font-semibold text-stone-900"
            >
              Редагувати бренд
            </h3>
            <form className="mt-4 space-y-4" onSubmit={onUpdateBrand}>
              <div>
                <label className={labelClass} htmlFor="eb-name">
                  Назва
                </label>
                <input
                  id="eb-name"
                  name="name"
                  required
                  className={inputClass}
                  defaultValue={editBrand.name}
                  disabled={brandBusy}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="eb-logo">
                  URL логотипу
                </label>
                <input
                  id="eb-logo"
                  name="logoUrl"
                  type="url"
                  required
                  className={inputClass}
                  defaultValue={editBrand.logoUrl}
                  disabled={brandBusy}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="eb-icon">
                  Іконка (залиште порожнім, щоб скинути)
                </label>
                <input
                  id="eb-icon"
                  name="iconName"
                  className={inputClass}
                  defaultValue={editBrand.iconName ?? ""}
                  disabled={brandBusy}
                />
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                <button type="submit" className={btnPrimary} disabled={brandBusy}>
                  {brandBusy ? "Збереження…" : "Зберегти"}
                </button>
                <button
                  type="button"
                  className={btnGhost}
                  disabled={brandBusy}
                  onClick={() => setEditBrand(null)}
                >
                  Скасувати
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {editModel ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-model-title"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-stone-200 bg-white p-6 shadow-xl">
            <h3
              id="edit-model-title"
              className="text-lg font-semibold text-stone-900"
            >
              Редагувати модель
            </h3>
            <form className="mt-4 space-y-4" onSubmit={onUpdateModel}>
              <div>
                <label className={labelClass} htmlFor="em-brand">
                  Бренд
                </label>
                <select
                  id="em-brand"
                  name="brandId"
                  required
                  className={inputClass}
                  disabled={modelBusy}
                  defaultValue={editModel.brandId}
                >
                  {brandsSorted.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass} htmlFor="em-name">
                  Модель
                </label>
                <input
                  id="em-name"
                  name="name"
                  required
                  className={inputClass}
                  defaultValue={editModel.name}
                  disabled={modelBusy}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="em-year">
                  Рік випуску
                </label>
                <input
                  id="em-year"
                  name="releaseYear"
                  type="number"
                  required
                  min={1990}
                  max={2035}
                  className={inputClass}
                  defaultValue={editModel.releaseYear}
                  disabled={modelBusy}
                />
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="submit"
                  className={btnPrimary}
                  disabled={modelBusy}
                >
                  {modelBusy ? "Збереження…" : "Зберегти"}
                </button>
                <button
                  type="button"
                  className={btnGhost}
                  disabled={modelBusy}
                  onClick={() => setEditModel(null)}
                >
                  Скасувати
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {editService ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-svc-title"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-stone-200 bg-white p-6 shadow-xl">
            <h3
              id="edit-svc-title"
              className="text-lg font-semibold text-stone-900"
            >
              Редагувати послугу
            </h3>
            <form className="mt-4 space-y-4" onSubmit={onUpdateService}>
              <div>
                <label className={labelClass} htmlFor="es-model">
                  Модель пристрою
                </label>
                <select
                  id="es-model"
                  name="deviceModelId"
                  required
                  className={inputClass}
                  disabled={serviceBusy}
                  defaultValue={editService.deviceModelId}
                >
                  {modelsSorted.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.brandName} — {m.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass} htmlFor="es-name">
                  Назва послуги
                </label>
                <input
                  id="es-name"
                  name="name"
                  required
                  className={inputClass}
                  defaultValue={editService.name}
                  disabled={serviceBusy}
                />
              </div>
                <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass} htmlFor="es-price">
                    Ціна, ₴
                  </label>
                  <input
                    id="es-price"
                    name="priceUah"
                    type="number"
                    required
                    min={0}
                    step={1}
                    className={inputClass}
                    defaultValue={editService.priceUah}
                    disabled={serviceBusy}
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="es-dur">
                    Тривалість, хв
                  </label>
                  <input
                    id="es-dur"
                    name="durationMinutes"
                    type="number"
                    required
                    min={1}
                    className={inputClass}
                    defaultValue={editService.durationMinutes}
                    disabled={serviceBusy}
                  />
                </div>
              </div>
              <div>
                <label className={labelClass} htmlFor="es-client-summary">
                  Короткий опис для клієнта
                </label>
                <textarea
                  id="es-client-summary"
                  name="clientSummary"
                  rows={2}
                  className={inputClass}
                  defaultValue={editService.clientSummary ?? ""}
                  disabled={serviceBusy}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="es-scope">
                  Що входить — по рядках
                </label>
                <textarea
                  id="es-scope"
                  name="scopeBulletsText"
                  rows={4}
                  className={inputClass}
                  defaultValue={editService.scopeBullets.join("\n")}
                  disabled={serviceBusy}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="es-price-lines">
                  Розбивка суми
                </label>
                <textarea
                  id="es-price-lines"
                  name="priceLinesText"
                  rows={3}
                  className={inputClass}
                  defaultValue={editService.priceLineItems
                    .map((x) => `${x.label} | ${x.amountUah}`)
                    .join("\n")}
                  disabled={serviceBusy}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="es-excl">
                  Не входить — по рядках
                </label>
                <textarea
                  id="es-excl"
                  name="exclusionsText"
                  rows={3}
                  className={inputClass}
                  defaultValue={editService.exclusions.join("\n")}
                  disabled={serviceBusy}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="es-fine">
                  Застереження / гарантія
                </label>
                <textarea
                  id="es-fine"
                  name="finePrint"
                  rows={2}
                  className={inputClass}
                  defaultValue={editService.finePrint ?? ""}
                  disabled={serviceBusy}
                />
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="submit"
                  className={btnPrimary}
                  disabled={serviceBusy}
                >
                  {serviceBusy ? "Збереження…" : "Зберегти"}
                </button>
                <button
                  type="button"
                  className={btnGhost}
                  disabled={serviceBusy}
                  onClick={() => setEditService(null)}
                >
                  Скасувати
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
