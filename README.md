# Workout Planner

Фінальний проєкт React, лабораторна №12, **варіант 8**. Каталог вправ, фільтри, анатомічний довідник, власний тижневий план і відмітки виконання.

**Сайт:** https://stas0321.github.io/workout-planner/

## Запуск

Node.js 22.22 або новіший.

```sh
git clone https://github.com/Stas0321/workout-planner.git
cd workout-planner
npm ci
npm run dev
```

Відкрийте адресу Vite з термінала; базовий шлях — `/workout-planner/`. Команди перевірки: `npm run lint`, `npm test`, `npm run build`. Production-перегляд: `npm run preview`.

## Можливості

- Каталог 876 вправ: пошук англійською, група м’язів, рівень підготовки, сортування A–Z/Z–A/за рівнем, 12 вправ на сторінку.
- Query params зберігають пошук, фільтри й сторінку; динамічний маршрут відкриває деталі.
- Пов’язаний довідник м’язів: анатомічні назви, розташування та посилання на відповідні вправи.
- Власний план: створення, редагування дня/підходів/повторень/нотатки, підтвердження видалення, відмітка виконання.
- Дві форми React Hook Form + Zod: вправа в плані та особисті налаштування.
- Persisted світла/темна тема, профіль і план; loading/error/retry/empty/success/pending.
- Додаткові можливості: lazy routes/code splitting, prefetch деталей при фокусі/наведенні та темна тема з persistence.

## Архітектура

Type-first: `domain/` — моделі, схеми, фільтри та словник UI; `data/` — HTTP, repositories, query options; `store/` — Zustand; `components/` — повторно використовувані картки, feedback, layout і діалог; `pages/` — маршрути. Стилі — SCSS + BEM, стилі UI-блоків окремо від глобального reset/теми.

**Server state:** TanStack Query зберігає каталог і довідник м’язів, керує кешем, станами запитів, retry, AbortSignal та prefetch. Repositories ізолюють URL та Zod-перевірку зовнішніх DTO. Каталог — зовнішній read-only JSON, тому пошук/сортування/пагінація виконуються над отриманим набором у UI. Server state не дублюється в Zustand або localStorage.

**Client-owned state:** Zustand persist зберігає власний план, профіль і тему. План містить id вправи та її назву як підпис вибраного запису, а не копію серверного каталогу. CRUD власного плану проходить через типізовані store operations та useMutation для pending/error/success. Серверні дані після цих mutations не змінюються, тому інвалідація серверного каталогу не потрібна. Під час mutation результат локального плану оновлюється через Zustand, а useMutation керує її життєвим циклом. Каталог доступний без акаунта; backend і токени не потрібні.

HashRouter забезпечує пряме відкриття та reload маршрутів на GitHub Pages без server rewrite. Маршрути: `#/`, `#/exercises`, `#/exercises/:id`, `#/muscles`, `#/plan`, `#/settings`, 404.

## Джерела даних

1. [Free Exercise DB](https://github.com/yuhonas/free-exercise-db): каталог і деталі вправ та зображення, Unlicense. JSON надходить з raw.githubusercontent.com, інструкції залишені мовою оригіналу (англійською).
2. [wger](https://github.com/wger-project/wger/blob/master/wger/exercises/fixtures/muscles.json): окремий серверний ресурс анатомічного довідника м’язів (AGPL-3.0). Зіставлення його груп із primaryMuscles ізольоване в muscleRepository; для груп без відповідника показано довідковий запис без вигаданих вправ.

Зовнішні ресурси можуть бути тимчасово недоступні: інтерфейс показує помилку й дозволяє повторити запит. Власний план залишається доступним незалежно від завантаження каталогу. LocalStorage прив’язане до браузера та origin; очищення сховища видаляє план. Ціль днів на тиждень — особистий орієнтир, не автоматично призначена програма.

## Публікація

GitHub Actions перевіряє ESLint, тести та production-build і публікує `dist` на GitHub Pages. Налаштування Pages: Source → GitHub Actions. Залежності зафіксовані в package-lock.json. У репозиторії немає секретів.
