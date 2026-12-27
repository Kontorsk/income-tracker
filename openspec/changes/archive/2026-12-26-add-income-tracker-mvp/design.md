# Design

## Context

См. `proposal.md`. «Доходник» — локальный PWA для ежедневного учёта доходов (несколько источников: сумма, необязательные часы и описание), расходов и рабочего времени. В записи может быть несколько доходов и расходов; доход без часов входит в доход, но не в часы. SPA/PWA на Vue 3 + TypeScript + Vite + Element Plus, без бэкенда. Вымышленный набор данных для примеров и тестов — `examples/sample-data.json`.

## Goals / Non-Goals

**Goals:** гибкий ввод доходов и расходов за день, точные формулы ставок и итогов, валидации против пустых/некорректных записей, локальное хранение, Excel-сводка за период, JSON-бэкап, PWA, тесты.

**Non-Goals:** аккаунты, синхронизация, импорт Excel, налоговый учёт, фиксированный справочник источников/статей расходов.

## Decisions

- **FSD-архитектура (канонические слои и сегменты):**
  - `src/app` — `App.vue`, `main.ts`, `router.ts`, глобальные токены/тема/reset в `styles/index.scss`;
  - `src/pages` — срезы `month/ui/MonthPage.vue`, `summary/ui/SummaryPage.vue`, `settings/ui/SettingsPage.vue`;
  - `src/widgets` — срезы `app-header/ui/AppHeader.vue`, `month-nav/ui/MonthNav.vue`, `month-table/ui/MonthTable.vue`, `bar-chart/ui/BarChart.vue`;
  - `src/features` — срезы с сегментами `ui/` и `model/`, публичным `index.ts`: `entry-form/`, `work-calendar/`, `export-xlsx/`;
  - `src/entities/entry` — `model/` (`types`, `limits`, `details`, `income`, `tableSort`, `suggestions`, `incomeStore`, `persistence`) и публичный `index.ts`;
  - `src/shared` — `ui/Base*` и `lib/{time,theme,download,suggestions}`.
- **UI:** Element Plus (`ElButton`, `ElInput`, `ElSelect`, `ElDialog`, `ElForm`, `ElTable` и др.) и собственные обёртки `BaseButton`, `BaseIconButton`, `BaseInput`, `BaseSelect`, `BaseModal`, `BaseEmptyState`, `BaseStatCard`, `BaseStatsGrid`, `BaseCard`, `BasePage`, `BaseText`, `BaseField`, `BaseForm`, `BaseTable`, `BaseDivider`. Компонентные стили — в `<style scoped lang="scss">`, для внутренностей Element Plus используются `:global(...)` с уникальными классами; глобально остаются только CSS-переменные тем, reset и утилиты.
- **Модалки:** `BaseModal` по умолчанию закрывается по клику вне модалки и по Escape. Форма записи передаёт `closeOnClickModal=false` и `closeOnPressEscape=false` (Escape обрабатывается отдельно с учётом поповера удаления). Календарь и Excel-сводка используют поведение по умолчанию.
- **Модель v4:**
  ```ts
  IncomeItem { id, amount, hours: number | null, comment }
  ExpenseItem { id, amount, comment }
  DayEntry { id, date, incomes: IncomeItem[], expenses: ExpenseItem[], note }
  AppData { version: 4, entries: DayEntry[], settings: { theme, calendarOverrides? } }
  ```
  Одна запись на дату. «Доход без часов» — это доход с `hours: null`. `comment` у дохода — необязательное описание (до 100 символов, может быть пустым). `note` в форме скрыта и хранится для совместимости.
- **Валидации (форма, стор и хранилище):**
  - полностью пустые строки (без суммы, часов и описания) пропускаются;
  - заполненный доход: сумма > 0 и ≤ 9 999 999,99, comment опционален (≤ 100), часы опциональны (пусто/0 → null, отрицательные запрещены);
  - лимит часов: суммарные часы записи не больше `дни_месяца(дата) × 24` (например, 744 для декабря 2026); отдельный доход и сумма по записи проверяются по этому лимиту;
  - заполненный расход: сумма > 0 и ≤ 9 999 999,99, описание ≤ 100 (может быть пустым), при описании без суммы — ошибка;
  - запись без хотя бы одного дохода или расхода с суммой отклоняется;
  - дата валидна, уникальна среди записей; ошибки сохранения показываются внутри формы.
- **Формулы:** `incomeTotal = Σ incomes.amount`; `expenseTotal = Σ expenses.amount`; `net = incomeTotal − expenseTotal`; `hoursTotal = Σ (hours ?? 0)`; ставка = `amount / hours` при `hours > 0`; `grossHourly = incomeTotal / hoursTotal` при `hoursTotal > 0` (доходы без часов входят в доход, но не в часы); `netHourly = net / hoursTotal`.
- **Подсказки описаний:** `collectRecentSuggestions(entries, month, kind)` берёт описания только из текущего и предыдущего месяца относительно выбранного месяца, сортирует по дате записей и убирает дубли без учёта регистра.
- **Сводка:** группировка доходов по описанию (trim, без учёта регистра; пустое описание → «Без описания»); по группе сумма, часы, ставка. Итоги месяца и серия 6 месяцев. Таблица разбивки на сводке — Element Plus `ElTable` через `BaseTable`, с внутренним скроллом и закреплённой шапкой.
- **Excel (`.xlsx`):** формируется библиотекой `write-excel-file` (без ручной сборки XML). Кнопка «Excel-сводка» открывает модалку с переключателем «Один месяц» / «Несколько месяцев». В режиме одного месяца выбирается месяц; в режиме нескольких — диапазон минимум из двух месяцев (`from < to`). Каждый месяц становится отдельным листом с названием месяца (`Декабрь 2026`): сначала «Сводка за …» (итоги месяца → доходы по описаниям → расходы по описаниям), затем «Записи за …» (колонки как в таблице: Дата с днём недели, Доход: Описание / Сумма / Часы / ₽/час, Расход: Описание / Сумма). Имя файла: `income-YYYY-MM.xlsx` для одного месяца или `income-YYYY-MM_YYYY-MM.xlsx` для диапазона.
- **Хранение:** `localStorage['income-tracker:v4']`, версия 4; валидация структуры, уникальность дат, положительные суммы, лимит часов по месяцу; `calendarOverrides` опционален (старые данные без него загружаются); бэкап JSON. `examples/sample-data.json` использует тот же контракт `AppData` v4 и проверяется тестом.
- **Иконки:** в проекте две SVG-иконки: `public/tab-mark.svg` — белый знак рубля на фирменном градиенте для вкладки браузера, `public/brand-mark.svg` — логотип с двумя кружками (рубль и часы) для шапки и manifest PWA. Цвета градиента: `#4f46e5` → `#0ea5e9`.

## Risks / Trade-offs

- **Группировка по описанию** → регистр не важен, но опечатки создают отдельные группы, а пустое описание попадает в «Без описания»; acceptable для MVP.
- **localStorage ограничен** → есть JSON-бэкап.
- **PWA офлайн после первой загрузки** → стандартное поведение vite-plugin-pwa.

## Migration Plan

Ключ версии `income-tracker:v4`; старые данные v3 не мигрируются. Валидация v4 принимает данные без `settings.calendarOverrides`. Проверки: `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:e2e`, `npm run build`, `openspec validate add-income-tracker-mvp --strict`.

## Open Questions

Нет.
