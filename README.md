# Сервіс замовлення ремонтних послуг (Teh_SAP)

Веб-застосунок для розрахунку вартості ремонту техніки: вибір бренду → моделі → послуги, відображення ціни та орієнтовного часу виконання. Бекенд — **Next.js 14 (App Router)** + **MongoDB (Mongoose)**.

## Стек

| Шар        | Технології                          |
| ---------- | ----------------------------------- |
| Фреймворк  | Next.js 14, React 18, App Router    |
| Мова       | TypeScript (strict)                 |
| Стилі      | Tailwind CSS                        |
| БД         | MongoDB через Mongoose              |
| Іконки UI  | Lucide React                        |

## Вимоги

- **Node.js** 18+ (рекомендовано LTS)
- **MongoDB** локально або віддалено (доступ за URI)

## Швидкий старт

### 1. Залежності

```bash
npm install
```

### 2. База даних

За замовчуванням використовується:

`mongodb://localhost:27017/repair_service`

Щоб перевизначити URI, створіть файл `.env.local` у корені проєкту:

```env
MONGODB_URI=mongodb://localhost:27017/repair_service

# Адмін-панель (/admin): пароль входу та секрет куки сесії (обов’язково змініть у продакшені)
ADMIN_PASSWORD=superadmin123
ADMIN_SESSION_TOKEN=замініть-на-довгий-випадковий-рядок
```

Якщо `ADMIN_SESSION_TOKEN` не заданий, використовується небезпечний для продакшену дефолт — лише для локальної розробки.

Запустіть MongoDB, потім наповніть колекції тестовими даними:

```bash
npm run seed
```

Поки колекція `brands` порожня, у калькуляторі не з’являться логотипи брендів — після успішного сіду має бути щонайменше кілька брендів (Apple, Samsung, Xiaomi тощо).

Скрипт **очищає** відповідні колекції й записує дані знову (без дублікатів при повторних запусках).

### 3. Розробка

```bash
npm run dev
```

Відкрийте [http://localhost:3000](http://localhost:3000) — лендінг з калькулятором. Онлайн-діагностика: [http://localhost:3000/diagnostics](http://localhost:3000/diagnostics). Контакти внизу сторінки (`#contacts`).

**Windows:** можна запустити подвійним кліком `start-dev.bat` (автоматично виконає `npm install`, якщо немає `node_modules`).

Після змін у схемах Mongoose або логіці сідера повторно виконайте `npm run seed`, щоб узгодити дані в MongoDB.

## Скрипти npm

| Команда       | Опис                    |
| ------------- | ----------------------- |
| `npm run dev` | Режим розробки Next.js  |
| `npm run build` | Продакшн-збірка       |
| `npm run start` | Запуск після `build`  |
| `npm run lint`  | ESLint (Next)         |
| `npm run seed`  | Сідер MongoDB (ts-node) |

## Структура проєкту (скорочено)

```
Teh_SAP/
├── src/
│   ├── app/                 # /, /diagnostics, /track, /privacy, /admin, layout, globals.css
│   ├── actions/             # repair, diagnostic, order, auth, admin
│   ├── components/          # Header, Footer, RepairCalculator, DiagnosticWizard…
│   ├── lib/                 # Підключення MongoDB (кеш з’єднання)
│   ├── models/              # Mongoose-моделі
│   └── types/               # Спільні TS-типи (DTO тощо)
├── scripts/
│   └── seed.ts              # Сідер БД
├── start-dev.bat            # Швидкий запуск dev на Windows
├── next.config.mjs
├── tailwind.config.ts
├── tsconfig.json
└── tsconfig.seed.json       # Окремий TS-конфіг для `npm run seed`
```

## Основні сутності в БД

- **Brand** — бренд (назва, логотип URL, опційна іконка). У сіді за замовчуванням **Apple**, **Samsung** (локальний **`/brand-logos/samsung.svg`**) та **Xiaomi** (логотип з Wikimedia Commons). У `getBrands` старі Wikimedia-URL для Samsung автоматично підміняються на локальний шлях. Каталог моделей у `scripts/seed.ts` орієнтований на лінійки **2022–2025** (у т.ч. iPhone 15/16, Galaxy S23–S25 Ultra, Z Flip/Fold 6, середній сегмент A55 та Xiaomi 14/15 Ultra — роки випуску за публічними анонсами OEM).
- **DeviceModel** — модель пристрою, посилання на бренд, рік випуску
- **RepairService** — послуга ремонту для моделі: ціна (UAH), час (хв), опційно **розгорнутий опис для клієнта**: `clientSummary`, `scopeBullets`, `priceLineItems` (орієнтовна структура суми), `exclusions`, `finePrint`
- **DiagnosticQuestion** — дерево діагностики: `isFirst` (стартове питання), опційно `questionHint`; у **`answers`** — `nextQuestionId` або `repairServiceId`, опційно `hint` (підказка під варіантом) та `outcomeNote` (контекст для підсумку при переході до послуги)
- **Order** — заявка клієнта: контакти, `serviceId`, **`orderNumber`** (публічний номер `FIX-РІК-NNNNN`, атомарно з лічильника), **`priceAtMoment`** (знімок ціни з `RepairService` у момент створення), `status` (`pending` / `in_progress` / `completed` / `cancelled`)
- **Counter** — службова колекція для атомарних лічильників (наприклад, послідовність номерів за року)

### Номери заявок і відстеження

Після оформлення клієнт отримує публічний номер виду **`FIX-2025-00001`** і може перевірити статус на сторінці **`/track`**, ввівши цей номер **або** 24-символьний MongoDB `ObjectId` і телефон з заявки. Посилання з екрану успіху підставляє номер у query: `/track?n=FIX-2025-00001`. Для публічного пошуку діє окремий **rate limit** (див. `src/lib/rate-limit.ts`).

## Подальші кроки (чернетка)

Цей README буде оновлюватися в міру розвитку проєкту. Можливі напрями:

- автентифікація та кабінет користувача;
- інтеграція оплати / CRM;
- деплой (Vercel, Docker, VPS) і змінні середовища для продакшену.

---

_Останнє оновлення документа: за потреби вказуйте дату та короткий список змін у коміті._
