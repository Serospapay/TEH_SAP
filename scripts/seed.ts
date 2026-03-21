/**
 * Сідер MongoDB: очищає колекції та записує початкові дані.
 * Запуск: npm run seed (потрібен локальний MongoDB).
 */

import mongoose from "mongoose";
import connectDB, { MONGODB_URI } from "../src/lib/mongodb";
import {
  BrandModel,
  CounterModel,
  DeviceModelModel,
  RepairServiceModel,
  DiagnosticQuestionModel,
  OrderModel,
} from "../src/models";

type PriceLine = { label: string; amountUah: number };

type ServiceDef = {
  name: string;
  priceUah: number;
  durationMinutes: number;
  clientSummary?: string;
  scopeBullets?: string[];
  priceLineItems?: PriceLine[];
  exclusions?: string[];
  finePrint?: string;
};

function defaultRichForService(
  name: string,
  priceUah: number
): {
  clientSummary: string;
  scopeBullets: string[];
  priceLineItems: PriceLine[];
  exclusions: string[];
  finePrint: string;
} {
  const parts = Math.round(priceUah * 0.68);
  const labor = Math.max(0, priceUah - parts);
  return {
    clientSummary: `Роботи згідно з прайсом: «${name}». Нижче — типовий склад вартості. Підсумкова сума після огляду в сервісі може змінитися, якщо знадобиться інша запчастина або виявляться додаткові пошкодження.`,
    scopeBullets: [
      "Консультація та погодження обсягу робіт",
      "Розбирання / збирання, збереження зовнішнього вигляду корпусу за можливості",
      "Монтаж запчастини обраного класу (оригінал / сертифікований аналог — за узгодженням)",
      "Тестування ключових функцій після ремонту",
    ],
    priceLineItems: [
      { label: "Запчастина та витратні матеріали (орієнтовно)", amountUah: parts },
      { label: "Робота інженера, діагностика, тестування", amountUah: labor },
    ],
    exclusions: [
      "Додаткові несправності, виявлені під час розбору",
      "Відновлення даних, перенос інформації",
      "Заміна інших вузлів, не передбачених цією позицією прайсу",
    ],
    finePrint:
      "Онлайн-розрахунок орієнтовий. Фінальна вартість фіксується після фізичного огляду пристрою та узгодження з вами. Якщо сума по рядках розбивки відрізняється від підсумку в прайсі — орієнтуйтеся на підсумок у прайсі.",
  };
}

function mergeServiceRich(s: ServiceDef): {
  clientSummary: string;
  scopeBullets: string[];
  priceLineItems: PriceLine[];
  exclusions: string[];
  finePrint: string;
} {
  const fb = defaultRichForService(s.name, s.priceUah);
  return {
    clientSummary: s.clientSummary ?? fb.clientSummary,
    scopeBullets: s.scopeBullets ?? fb.scopeBullets,
    priceLineItems: s.priceLineItems ?? fb.priceLineItems,
    exclusions: s.exclusions ?? fb.exclusions,
    finePrint: s.finePrint ?? fb.finePrint,
  };
}

/** Типовий прайс Samsung / Xiaomi (AMOLED, USB-C) — орієнтовні суми для демо-каталогу. */
function samsungPhoneServices(
  displaySuffix: string,
  p: { d: number; b: number; port: number; back: number; cam: number }
): ServiceDef[] {
  return [
    {
      name: `Заміна дисплею (${displaySuffix})`,
      priceUah: p.d,
      durationMinutes: 85,
    },
    { name: "Заміна акумулятора", priceUah: p.b, durationMinutes: 45 },
    {
      name: "Заміна порту зарядки (USB-C)",
      priceUah: p.port,
      durationMinutes: 55,
    },
    {
      name: "Заміна задньої кришки / рамки",
      priceUah: p.back,
      durationMinutes: 70,
    },
    {
      name: "Заміна модуля камери (основний)",
      priceUah: p.cam,
      durationMinutes: 65,
    },
  ];
}

/** Galaxy Z Flip — гнучкий основний екран + Cover Screen. */
function samsungFlipServices(): ServiceDef[] {
  return [
    {
      name: "Заміна основного гнучкого дисплею (flex AMOLED)",
      priceUah: 16_900,
      durationMinutes: 110,
    },
    {
      name: "Заміна зовнішнього Cover Screen",
      priceUah: 5_990,
      durationMinutes: 70,
    },
    { name: "Заміна акумулятора", priceUah: 2_490, durationMinutes: 50 },
    {
      name: "Заміна порту зарядки (USB-C)",
      priceUah: 1_890,
      durationMinutes: 55,
    },
    {
      name: "Заміна задньої панелі / скла",
      priceUah: 3_190,
      durationMinutes: 75,
    },
  ];
}

/** Galaxy Z Fold — великий внутрішній екран + зовнішній. */
function samsungFoldServices(): ServiceDef[] {
  return [
    {
      name: 'Заміна основного гнучкого дисплею (7,6" fold AMOLED)',
      priceUah: 23_900,
      durationMinutes: 130,
    },
    {
      name: "Заміна зовнішнього Cover Screen",
      priceUah: 5_490,
      durationMinutes: 70,
    },
    { name: "Заміна акумулятора", priceUah: 2_790, durationMinutes: 55 },
    {
      name: "Заміна порту зарядки (USB-C)",
      priceUah: 1_990,
      durationMinutes: 55,
    },
    {
      name: "Заміна задньої панелі / скла",
      priceUah: 3_590,
      durationMinutes: 85,
    },
  ];
}

function appleSixServiceSet(opts: {
  port: "lightning" | "usbc";
  displayName: string;
  backName: string;
  d: number;
  b: number;
  portPrice: number;
  back: number;
  cam: number;
  diag: number;
}): ServiceDef[] {
  const portLabel =
    opts.port === "lightning"
      ? "Заміна порту зарядки (Lightning)"
      : "Заміна порту зарядки (USB-C)";
  return [
    { name: opts.displayName, priceUah: opts.d, durationMinutes: 95 },
    { name: "Заміна акумулятора", priceUah: opts.b, durationMinutes: 45 },
    { name: portLabel, priceUah: opts.portPrice, durationMinutes: 60 },
    { name: opts.backName, priceUah: opts.back, durationMinutes: 80 },
    {
      name: "Заміна основного модуля камери",
      priceUah: opts.cam,
      durationMinutes: 75,
    },
    {
      name: "Первинна діагностика та консультація (без ремонту)",
      priceUah: opts.diag,
      durationMinutes: 35,
    },
  ];
}

type ModelDef = {
  name: string;
  releaseYear: number;
  services: ServiceDef[];
};

type BrandDef = {
  key: string;
  name: string;
  logoUrl: string;
  iconName: string;
  models: ModelDef[];
};

const BRANDS: BrandDef[] = [
  {
    key: "apple",
    name: "Apple",
    logoUrl: "https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg",
    iconName: "Apple",
    models: [
      {
        name: "iPhone 13",
        releaseYear: 2021,
        services: [
          {
            name: "Заміна дисплею (оригінальний OLED)",
            priceUah: 7_490,
            durationMinutes: 90,
            clientSummary:
              "Повна заміна дисплейного модуля Super Retina XDR (OLED): зображення, сенсор, захисне скло. Підходить при тріщинах, відсутності зображення, «битих» пікселях, відмові сенсора.",
            scopeBullets: [
              "Зняття пошкодженого дисплейного модуля",
              "Монтаж нового OLED-модуля, калібрування сенсора та яскравості (за технічної можливості)",
              "Перевірка Face ID, фронтальної камери, датчика наближення та динаміка",
              "Тестування сенсорної зони та відображення",
            ],
            priceLineItems: [
              {
                label: "Дисплейний модуль OLED (оригінальний сервісний комплект)",
                amountUah: 5_290,
              },
              { label: "Робота, герметизація, тестування", amountUah: 2_200 },
            ],
            exclusions: [
              "Пошкодження материнської плати після падіння — окремий ремонт",
              "Сильна деформація рамки — може знадобитися додаткова рихтовка",
            ],
            finePrint:
              "Гарантія на запчастину та монтаж — згідно з правилами сервісу. Якщо після діагностики виявляться додаткові дефекти (наприклад, пошкоджений шлейф камери), вартість узгоджується окремо.",
          },
          {
            name: "Заміна акумулятора",
            priceUah: 2_490,
            durationMinutes: 45,
            clientSummary:
              "Заміна літій-іонного акумулятора з нульовим циклом для відновлення автономності та стабільної роботи без неочікуваних вимкнень.",
            scopeBullets: [
              "Зняття задньої панелі / екранного модуля залежно від стану герметизації",
              "Безпечне відключення старого АКБ та встановлення нового",
              "Калібрування потужності (де застосовно) та тест циклу заряд–розряд",
            ],
            priceLineItems: [
              { label: "Акумулятор сертифікованої якості", amountUah: 1_590 },
              { label: "Робота, тестування, гарантійний наклейковий контроль", amountUah: 900 },
            ],
            exclusions: [
              "Заміна порту зарядки, якщо він пошкоджений окремо",
              "Проблеми з платою живлення — потребують окремої діагностики",
            ],
            finePrint:
              "Ємність після заміни залежить від обраного класу акумулятора; фактичні показники оголошуються до монтажу.",
          },
          {
            name: "Заміна порту зарядки (Lightning)",
            priceUah: 1_890,
            durationMinutes: 60,
            clientSummary:
              "Заміна нижнього шлейфу з роз'ємом Lightning і мікрофоном (залежно від комплектації): усуває відсутність зарядки, «бовтання» роз'єму, інколи — проблеми з мікрофоном.",
            scopeBullets: [
              "Розбирання пристрою з мінімізуванням ризику для корпусу",
              "Заміна шлейфу з роз'ємом Lightning / мікрофоном",
              "Перевірка зарядки, передачі даних, голосового зв'язку",
            ],
            priceLineItems: [
              { label: "Шлейф з роз'ємом Lightning (комплект)", amountUah: 1_050 },
              { label: "Робота, тестування", amountUah: 840 },
            ],
            exclusions: [
              "Пошкодження материнської плати (контролер зарядки)",
              "Заміна акумулятора, якщо він деградував окремо",
            ],
            finePrint:
              "Якщо після удару постраждала плата, може знадобитися мікропайка або заміна компонентів — це не входить у стандартну заміну шлейфу.",
          },
          {
            name: "Заміна задньої панелі / скла",
            priceUah: 3_290,
            durationMinutes: 75,
            clientSummary:
              "Повна заміна заднього скла / корпусної частини з відновленням зовнішнього вигляду. Підходить при тріщинах, відколах, потраплянні вологи через корпус.",
            scopeBullets: [
              "Розбирання внутрішніх модулів з захистом плати",
              "Монтаж нової задньої панелі / скла з перевіркою герметизації",
              "Тест бездротового зарядження, камер, кнопок",
            ],
            priceLineItems: [
              { label: "Задня панель / скло (оригінальний / сервісний клас)", amountUah: 2_150 },
              { label: "Робота, клейові матеріали, тестування", amountUah: 1_140 },
            ],
            exclusions: [
              "Пошкодження камер або дисплея — окремі позиції прайсу",
              "Відновлення після вологи в платі — окремий ремонт",
            ],
            finePrint:
              "Колір і відтінок панелі узгоджуються перед монтажем; після зміни корпусу можлива повторна калібрування деяких датчиків.",
          },
          {
            name: "Заміна основного модуля камери",
            priceUah: 4_390,
            durationMinutes: 75,
            clientSummary:
              "Заміна основного блоку камер (ширококутна + надширококутна): при змазаних об'єктивах, плямах на фото, «чорному» екрані камери, механічних пошкодженнях.",
            scopeBullets: [
              "Діагностика камерного модуля та шлейфів",
              "Монтаж нового модуля з калібруванням фокусу",
              "Перевірка зйомки, стабілізації, спалаху",
            ],
            priceLineItems: [
              { label: "Модуль основних камер (орієнтовно)", amountUah: 3_050 },
              { label: "Робота, тестування", amountUah: 1_340 },
            ],
            exclusions: [
              "Пошкодження материнської плати або обробки зображення",
              "Проблеми з передньою (селфі) камерою — інша позиція",
            ],
            finePrint:
              "Якщо дефект не в модулі, а в платі або ПЗ, після діагностики запропонуємо варіанти без зайвої заміни.",
          },
          {
            name: "Первинна діагностика та консультація (без ремонту)",
            priceUah: 590,
            durationMinutes: 35,
            clientSummary:
              "Очний огляд пристрою, фіксація симптомів, перевірка базових вузлів (живлення, дисплей, мережа, накопичувач) без виконання заміни запчастин. Підходить, коли симптоми суперечливі або потрібен другий погляд перед ремонтом.",
            scopeBullets: [
              "Розмова з майстром, уточнення історії пошкодження",
              "Зовнішній огляд, базові тести (без розбирання — за потреби легкий частковий доступ)",
              "Висновок: можливі варіанти ремонту та орієнтовні бюджети",
            ],
            priceLineItems: [
              { label: "Час інженера та кабінет діагностики", amountUah: 590 },
            ],
            exclusions: [
              "Вартість запчастин і робіт після узгодження ремонту",
              "Глибока мікропайка або відновлення плати",
            ],
            finePrint:
              "Якщо ви погоджуєте подальший ремонт у нашому сервісі, частину діагностики можна зарахувати в ремонт — уточнюється на місці.",
          },
        ],
      },
      {
        name: "iPhone 14",
        releaseYear: 2022,
        services: appleSixServiceSet({
          port: "lightning",
          displayName: "Заміна дисплею (Super Retina XDR)",
          backName: "Заміна задньої панелі",
          d: 8_190,
          b: 2_690,
          portPrice: 1_990,
          back: 3_590,
          cam: 4_590,
          diag: 590,
        }),
      },
      {
        name: "iPhone 14 Pro",
        releaseYear: 2022,
        services: appleSixServiceSet({
          port: "lightning",
          displayName: "Заміна дисплею (ProMotion OLED / Always-On)",
          backName: "Заміна задньої панелі (нерж. сталь)",
          d: 9_390,
          b: 2_790,
          portPrice: 2_090,
          back: 4_190,
          cam: 5_290,
          diag: 590,
        }),
      },
      {
        name: "iPhone 15",
        releaseYear: 2023,
        services: appleSixServiceSet({
          port: "usbc",
          displayName: "Заміна дисплею (Super Retina XDR, OLED)",
          backName: "Заміна задньої панелі з матовим склом",
          d: 9_090,
          b: 2_790,
          portPrice: 2_190,
          back: 3_990,
          cam: 5_090,
          diag: 590,
        }),
      },
      {
        name: "iPhone 15 Pro",
        releaseYear: 2023,
        services: appleSixServiceSet({
          port: "usbc",
          displayName: "Заміна дисплею (ProMotion OLED, титан)",
          backName: "Заміна задньої панелі / титанової рамки",
          d: 11_290,
          b: 2_890,
          portPrice: 2_290,
          back: 4_590,
          cam: 5_890,
          diag: 590,
        }),
      },
      {
        name: "iPhone 16",
        releaseYear: 2024,
        services: appleSixServiceSet({
          port: "usbc",
          displayName: "Заміна дисплею (Super Retina XDR, OLED)",
          backName: "Заміна задньої панелі",
          d: 9_590,
          b: 2_790,
          portPrice: 2_190,
          back: 4_090,
          cam: 5_290,
          diag: 590,
        }),
      },
      {
        name: "iPhone 16 Pro",
        releaseYear: 2024,
        services: appleSixServiceSet({
          port: "usbc",
          displayName: "Заміна дисплею (ProMotion OLED, титан Grade 5)",
          backName: "Заміна задньої панелі / титанової рамки",
          d: 12_690,
          b: 2_990,
          portPrice: 2_390,
          back: 4_890,
          cam: 6_390,
          diag: 590,
        }),
      },
      {
        name: "iPhone 16 Pro Max",
        releaseYear: 2024,
        services: appleSixServiceSet({
          port: "usbc",
          displayName: "Заміна дисплею (ProMotion OLED, формат Pro Max)",
          backName: "Заміна задньої панелі / титанової рамки",
          d: 13_890,
          b: 2_990,
          portPrice: 2_390,
          back: 5_190,
          cam: 6_590,
          diag: 590,
        }),
      },
    ],
  },
  {
    key: "samsung",
    name: "Samsung",
    /** Локальний SVG: зовнішній Wikimedia-URL для цього файлу часто дає 404 */
    logoUrl: "/brand-logos/samsung.svg",
    iconName: "Smartphone",
    models: [
      {
        name: "Galaxy S21 FE",
        releaseYear: 2022,
        services: samsungPhoneServices("AMOLED 120 Hz", {
          d: 5_990,
          b: 2_090,
          port: 1_590,
          back: 2_290,
          cam: 3_190,
        }),
      },
      {
        name: "Galaxy S22",
        releaseYear: 2022,
        services: samsungPhoneServices("Dynamic AMOLED 2X", {
          d: 6_890,
          b: 2_190,
          port: 1_690,
          back: 2_490,
          cam: 3_390,
        }),
      },
      {
        name: "Galaxy S23",
        releaseYear: 2023,
        services: samsungPhoneServices("Dynamic AMOLED 2X", {
          d: 7_490,
          b: 2_290,
          port: 1_790,
          back: 2_990,
          cam: 3_790,
        }),
      },
      {
        name: "Galaxy S23 Ultra",
        releaseYear: 2023,
        services: samsungPhoneServices("Dynamic AMOLED 2X (вигнутий край)", {
          d: 8_990,
          b: 2_490,
          port: 1_890,
          back: 3_390,
          cam: 4_590,
        }),
      },
      {
        name: "Galaxy S24",
        releaseYear: 2024,
        services: samsungPhoneServices("Dynamic AMOLED 2X", {
          d: 8_190,
          b: 2_390,
          port: 1_890,
          back: 3_090,
          cam: 4_190,
        }),
      },
      {
        name: "Galaxy S24 Ultra",
        releaseYear: 2024,
        services: samsungPhoneServices("Dynamic AMOLED 2X (Anti-reflective)", {
          d: 9_790,
          b: 2_590,
          port: 1_990,
          back: 3_690,
          cam: 4_990,
        }),
      },
      {
        name: "Galaxy S25",
        releaseYear: 2025,
        services: samsungPhoneServices("Dynamic AMOLED 2X (M13)", {
          d: 8_690,
          b: 2_490,
          port: 1_990,
          back: 3_290,
          cam: 4_390,
        }),
      },
      {
        name: "Galaxy S25 Ultra",
        releaseYear: 2025,
        services: samsungPhoneServices(
          "Dynamic AMOLED 2X, Corning Gorilla Armor 2",
          {
            d: 10_290,
            b: 2_790,
            port: 2_190,
            back: 3_990,
            cam: 5_290,
          }
        ),
      },
      {
        name: "Galaxy Z Flip 6",
        releaseYear: 2024,
        services: samsungFlipServices(),
      },
      {
        name: "Galaxy Z Fold 6",
        releaseYear: 2024,
        services: samsungFoldServices(),
      },
      {
        name: "Galaxy A55 5G",
        releaseYear: 2024,
        services: samsungPhoneServices("Super AMOLED 120 Hz", {
          d: 4_990,
          b: 1_890,
          port: 1_390,
          back: 1_990,
          cam: 2_790,
        }),
      },
    ],
  },
  {
    key: "xiaomi",
    name: "Xiaomi",
    /** Wikimedia Commons — векторний логотип бренду (перевірено: commons/2/29/Xiaomi_logo.svg) */
    logoUrl:
      "https://upload.wikimedia.org/wikipedia/commons/2/29/Xiaomi_logo.svg",
    iconName: "Smartphone",
    models: [
      {
        name: "Redmi Note 13 Pro 5G",
        releaseYear: 2024,
        services: samsungPhoneServices("AMOLED 120 Hz", {
          d: 4_490,
          b: 1_790,
          port: 1_290,
          back: 1_790,
          cam: 2_490,
        }),
      },
      {
        name: "Xiaomi 14",
        releaseYear: 2024,
        services: samsungPhoneServices("LTPO AMOLED", {
          d: 7_190,
          b: 2_190,
          port: 1_690,
          back: 2_790,
          cam: 3_590,
        }),
      },
      {
        name: "Xiaomi 15 Ultra",
        releaseYear: 2025,
        services: samsungPhoneServices("2K LTPO AMOLED", {
          d: 8_790,
          b: 2_490,
          port: 1_890,
          back: 3_290,
          cam: 4_790,
        }),
      },
    ],
  },
];

async function clearCollections(): Promise<void> {
  await Promise.all([
    OrderModel.deleteMany({}),
    CounterModel.deleteMany({}),
    DiagnosticQuestionModel.deleteMany({}),
    RepairServiceModel.deleteMany({}),
    DeviceModelModel.deleteMany({}),
    BrandModel.deleteMany({}),
  ]);
}

function findServiceIdByName(
  entries: Array<{ id: mongoose.Types.ObjectId; name: string }>,
  name: string
): mongoose.Types.ObjectId {
  const found = entries.find((e) => e.name === name);
  if (!found) {
    throw new Error(`Не знайдено послугу за назвою: ${name}`);
  }
  return found.id;
}

async function seed(): Promise<void> {
  await connectDB();

  await clearCollections();

  const brandDocs = await BrandModel.insertMany(
    BRANDS.map((b) => ({
      name: b.name,
      logoUrl: b.logoUrl,
      iconName: b.iconName,
    }))
  );

  const brandIdByKey = new Map<string, mongoose.Types.ObjectId>();
  BRANDS.forEach((b, i) => {
    const doc = brandDocs[i];
    if (!doc?._id) {
      throw new Error("Помилка створення бренду");
    }
    brandIdByKey.set(b.key, doc._id as mongoose.Types.ObjectId);
  });

  const deviceModelIds: mongoose.Types.ObjectId[] = [];
  const deviceModelMeta: Array<{
    brandKey: string;
    modelName: string;
    id: mongoose.Types.ObjectId;
  }> = [];

  for (const b of BRANDS) {
    const bid = brandIdByKey.get(b.key);
    if (!bid) throw new Error(`Невідомий ключ бренду: ${b.key}`);

    for (const m of b.models) {
      const dm = await DeviceModelModel.create({
        name: m.name,
        brand: bid,
        releaseYear: m.releaseYear,
      });
      deviceModelIds.push(dm._id as mongoose.Types.ObjectId);
      deviceModelMeta.push({
        brandKey: b.key,
        modelName: m.name,
        id: dm._id as mongoose.Types.ObjectId,
      });
    }
  }

  const repairServiceEntries: Array<{
    id: mongoose.Types.ObjectId;
    name: string;
    deviceModelId: mongoose.Types.ObjectId;
  }> = [];

  for (const b of BRANDS) {
    for (const m of b.models) {
      const dm = deviceModelMeta.find(
        (x) => x.brandKey === b.key && x.modelName === m.name
      );
      if (!dm) {
        throw new Error(`Немає DeviceModel для ${b.key} / ${m.name}`);
      }

      for (const s of m.services) {
        const rich = mergeServiceRich(s);
        const rs = await RepairServiceModel.create({
          name: s.name,
          deviceModel: dm.id,
          priceUah: s.priceUah,
          durationMinutes: s.durationMinutes,
          clientSummary: rich.clientSummary,
          scopeBullets: rich.scopeBullets,
          priceLineItems: rich.priceLineItems,
          exclusions: rich.exclusions,
          finePrint: rich.finePrint,
        });
        repairServiceEntries.push({
          id: rs._id as mongoose.Types.ObjectId,
          name: s.name,
          deviceModelId: dm.id,
        });
      }
    }
  }

  const iphone13 = deviceModelMeta.find(
    (x) => x.brandKey === "apple" && x.modelName === "iPhone 13"
  );
  if (!iphone13) {
    throw new Error("Очікувалась модель iPhone 13 для дерева діагностики");
  }

  const svcForIphone13 = repairServiceEntries.filter(
    (e) => e.deviceModelId.toString() === iphone13.id.toString()
  );

  const idScreen = findServiceIdByName(
    svcForIphone13,
    "Заміна дисплею (оригінальний OLED)"
  );
  const idBattery = findServiceIdByName(svcForIphone13, "Заміна акумулятора");
  const idPort = findServiceIdByName(
    svcForIphone13,
    "Заміна порту зарядки (Lightning)"
  );
  const idBack = findServiceIdByName(
    svcForIphone13,
    "Заміна задньої панелі / скла"
  );
  const idCamera = findServiceIdByName(
    svcForIphone13,
    "Заміна основного модуля камери"
  );
  const idDiag = findServiceIdByName(
    svcForIphone13,
    "Первинна діагностика та консультація (без ремонту)"
  );

  const qScreen = await DiagnosticQuestionModel.create({
    questionText: "Як виглядає проблема з екраном?",
    questionHint:
      "Онлайн-оцінка покриває типові симптоми дисплея. Фінальний перелік робіт після падіння або контакту з рідиною часто уточнюється після огляду в сервісі.",
    isFirst: false,
    answers: [
      {
        label: "Скло розбите, але зображення є і сенсор реагує",
        hint: "Найчастіше — заміна дисплейного модуля цілком",
        repairServiceId: idScreen,
        outcomeNote:
          "За описом ймовірна заміна OLED-модуля: при збереженому зображенні матриця ще працює, але цілісність скла/сенсора порушена — експлуатація без ремонту підвищує ризик для внутрішніх вузлів.",
      },
      {
        label: "Екран чорний або без зображення",
        hint: "Може бути дисплей, шлейф або плата — базово підбираємо заміну модуля",
        repairServiceId: idScreen,
        outcomeNote:
          "Чорний екран часто пов'язаний із дисплеєм або шлейфом; якщо після заміни модуля зображення не з'явиться, потрібна глибша діагностика плати — про це попередимо до робіт.",
      },
      {
        label: "Мерехтіння, смуги, плями, «пригари» на зображенні",
        hint: "Типово дефект матриці / модуля",
        repairServiceId: idScreen,
        outcomeNote:
          "Смуги та плями зазвичай вказують на пошкодження OLED-панелі або шлейфу — орієнтуємось на заміну дисплейного модуля з подальшим тестом.",
      },
    ],
  });

  const qPower = await DiagnosticQuestionModel.create({
    questionText: "Що саме з живленням або зарядкою?",
    questionHint:
      "Симптоми можуть перетинатися: наприклад, «не заряджається» інколи пов'язано і з портом, і з платою. Нижче — найімовірніші типові рішення з прайсу.",
    isFirst: false,
    answers: [
      {
        label: "Не заряджається або кабель слабо тримається в роз'ємі",
        hint: "Часто шлейф Lightning / забруднення / знос",
        repairServiceId: idPort,
        outcomeNote:
          "За описом спершу перевіряємо роз'єм і шлейф: це найчастіша причина відсутності зарядки при справному адаптері.",
      },
      {
        label: "Швидко розряджається при звичайному використанні",
        hint: "Деградація АКБ за циклами",
        repairServiceId: idBattery,
        outcomeNote:
          "При скороченому часу роботи без навантажень найімовірніша заміна акумулятора; після монтажу перевіряємо споживання.",
      },
      {
        label: "Сильно гріється під час зарядки або на холостому ходу",
        hint: "Може бути АКБ або плата — стартуємо з безпечної перевірки АКБ",
        repairServiceId: idBattery,
        outcomeNote:
          "Перегрів часто пов'язаний із деградованим акумулятором; якщо симптом лишиться після заміни — потрібна діагностика плати (окремий сценарій).",
      },
      {
        label: "Корпус деформований біля роз'єму або слід удару",
        hint: "Ризик обриву доріжок — може знадобитися і корпус, і шлейф",
        repairServiceId: idBack,
        outcomeNote:
          "Деформація біля роз'єму нерідко супроводжує пошкодження задньої панелі та додатковий ризик для шлейфа — орієнтуємось на відновлення корпусу та подальшу перевірку зарядки.",
      },
    ],
  });

  const qBody = await DiagnosticQuestionModel.create({
    questionText: "Що з корпусом, кнопками або механікою?",
    questionHint:
      "Ці симптоми часто потребую огляду: інколи одночасно пошкоджені шлейфи або кріплення.",
    isFirst: false,
    answers: [
      {
        label: "Тріщини заднього скла, сколи, волога всередині після падіння",
        hint: "Заміна задньої панелі / скла",
        repairServiceId: idBack,
        outcomeNote:
          "За вашим вибором ймовірна заміна заднього скла / панелі з подальшою перевіркою герметизації та бездротового заряджання.",
      },
      {
        label: "Роз'єм розхитаний, не заряджає, металевий штекер «бовтається»",
        hint: "Типово шлейф з Lightning",
        repairServiceId: idPort,
        outcomeNote:
          "Механічний знос роз'єму зазвичай вирішується заміною шлейфа з роз'ємом; якщо є пошкодження плати — уточнимо після огляду.",
      },
      {
        label: "Кнопки гучності або живлення залипають / натискаються туго",
        hint: "Може бути окремий шлейф або забруднення — часто потрібна очна діагностика",
        repairServiceId: idDiag,
        outcomeNote:
          "Залипання кнопок має кілька причин (шлейф, волога, корпус); без розбору ризикуємо помилитися з прайсом — пропонуємо спочатку первинну діагностику та план ремонту.",
      },
      {
        label: "Інший симптом або поєднання поломок",
        hint: "Підбір ремонту після огляду",
        repairServiceId: idDiag,
        outcomeNote:
          "Для нетипового або комбінованого випадку спершу фіксуємо симптоми на діагностиці, потім узгоджуємо роботи й вартість.",
      },
    ],
  });

  const qMisc = await DiagnosticQuestionModel.create({
    questionText: "Що з камерою, звуком або зв'язком?",
    questionHint:
      "Ці підсистеми залежать і від модулів, і від плати. Онлайн можемо вузько підказати напрям; точний обсяг — після тестів у сервісі.",
    isFirst: false,
    answers: [
      {
        label: "Погана якість фото, не фокусує, плями, «битий» об'єктив",
        hint: "Ймовірна заміна модуля основних камер",
        repairServiceId: idCamera,
        outcomeNote:
          "За описом найімовірніше потрібна заміна основного блоку камер; якщо дефект програмний або на платі — скоригуємо після діагностики.",
      },
      {
        label: "Немає звуку в динаміку, хрипить, тихо під час розмов",
        hint: "Потрібна перевірка динаміків і шлейфів",
        repairServiceId: idDiag,
        outcomeNote:
          "Проблеми звуку часто мають кілька джерел (динамік, мікрофон, шлейф, плата) — спочатку рекомендуємо діагностику з чітким планом ремонту.",
      },
      {
        label: "Слабкий прийом LTE/Wi‑Fi, часті обриви зв'язку",
        hint: "Можливі антенні шлейфи або плата",
        repairServiceId: idDiag,
        outcomeNote:
          "Симптоми радіоканалу без тестів легко сплутати з програмними; безпечніше почати з діагностики радіочастини та антенних контурів.",
      },
      {
        label: "Кілька симптомів одразу або після падіння в воду",
        hint: "Комплексна діагностика",
        repairServiceId: idDiag,
        outcomeNote:
          "Комбіновані або після рідини сценарії майже завжди потребують поетапної діагностики — підкажемо варіанти після огляду.",
      },
    ],
  });

  await DiagnosticQuestionModel.create({
    questionText: "Що турбує найбільше в роботі телефону?",
    questionHint:
      "Дерево орієнтоване на модель iPhone 13 з прайсу. Якщо у вас інша модель — використайте калькулятор на головній: підсумок і склад ціни будуть для обраного пристрою.",
    isFirst: true,
    answers: [
      {
        label: "Екран: зображення, сенсор, скло",
        hint: "Тріщини, смуги, чорний екран",
        nextQuestionId: qScreen._id as mongoose.Types.ObjectId,
      },
      {
        label: "Живлення, батарея, зарядка",
        hint: "Не заряджає, швидко сідає, гріється",
        nextQuestionId: qPower._id as mongoose.Types.ObjectId,
      },
      {
        label: "Корпус, кнопки, роз'єми, задня кришка",
        hint: "Механіка та зовнішні пошкодження",
        nextQuestionId: qBody._id as mongoose.Types.ObjectId,
      },
      {
        label: "Камера, звук, мережа, зв'язок",
        hint: "Зйомка, динаміки, LTE/Wi‑Fi",
        nextQuestionId: qMisc._id as mongoose.Types.ObjectId,
      },
      {
        label: "Не можу визначити / потрібна очна діагностика",
        hint: "Консультація та план робіт після огляду",
        repairServiceId: idDiag,
        outcomeNote:
          "Ви обрали сценарій без чіткого самодіагнозу — це нормально: первинна діагностика допоможе структурувати симптоми й запропонувати точний ремонт без зайвих замін.",
      },
    ],
  });

  console.log("Seed завершено успішно.");
  console.log(`URI: ${MONGODB_URI}`);
  console.log(
    `Бренди: ${brandDocs.length}, моделі: ${deviceModelMeta.length}, послуги: ${repairServiceEntries.length}, питання діагностики: 5`
  );
}

seed()
  .then(async () => {
    await mongoose.connection.close();
    process.exit(0);
  })
  .catch(async (err: unknown) => {
    console.error("Помилка seed:", err);
    try {
      await mongoose.connection.close();
    } catch {
      /* ignore */
    }
    process.exit(1);
  });
