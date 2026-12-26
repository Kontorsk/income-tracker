import { expect, test, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { unzipSync, strFromU8 } from 'fflate';
import { format, subMonths } from 'date-fns';
import { ru } from 'date-fns/locale';

async function expectDialogCentered(page: Page): Promise<void> {
  await expect
    .poll(async () => {
      const box = await page.locator('.el-dialog.modal-card').boundingBox();
      const viewport = page.viewportSize();
      if (!box || !viewport) return Number.POSITIVE_INFINITY;
      return Math.max(
        Math.abs(box.x + box.width / 2 - viewport.width / 2),
        Math.abs(box.y + box.height / 2 - viewport.height / 2),
      );
    })
    .toBeLessThan(2);
}

test('добавление источников дохода, расхода с описанием, итоги и сводка', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('month-title')).toBeVisible();
  await expect(page.getByTestId('empty-state')).toBeVisible();

  await page.getByTestId('open-entry-empty').click();
  await expect(page.getByTestId('entry-form')).toBeVisible();
  await expectDialogCentered(page);

  await expect(page.getByTestId('income-suggestion')).toHaveCount(0);
  await expect(page.getByTestId('expense-suggestion')).toHaveCount(0);
  await page.getByTestId('income-description').fill('Студия');
  await page.getByTestId('income-amount').fill('1500');
  await page.getByTestId('income-hours').fill('3');
  await page.getByTestId('add-income').click();
  await page.getByTestId('income-description-1').fill('Консультация');
  await page.getByTestId('income-amount-1').fill('500');
  await page.getByTestId('expense-amount').fill('300');
  await page.getByTestId('expense-description').fill('материалы');
  await page.getByTestId('entry-save').click();

  await expect(page.getByTestId('entry-row')).toHaveCount(1);
  const table = page.getByTestId('entries-table');
  await expect(table).toContainText('Студия');
  await expect(table).toContainText('Консультация');
  await expect(table).toContainText('1 500');
  await expect(table).toContainText('500');
  await expect(table).toContainText('материалы');
  await expect(table).toContainText('Доход');
  await expect(table).toContainText('Расход');
  await expect(table).toContainText('Описание');
  await expect(table).toContainText('Сумма');
  await expect(table).toContainText('₽/час');
  await expect(table.locator('thead')).toContainText('Часы');
  await expect(table.locator('tbody tr')).toHaveCount(2);
  await expect(table.locator('tbody tr').nth(0)).toContainText('500 ₽/ч');
  await expect(table.locator('tbody tr').nth(1)).toContainText('—');
  await expect(page.locator('.stat-card').filter({ hasText: 'Чистый доход' })).toContainText('1 700');
  await expect(page.locator('.stat-card').filter({ hasText: 'Средний ₽/ч' })).toContainText('666,67 ₽/ч');

  await page.getByTestId('open-entry').click();
  await expect(page.getByTestId('income-suggestion')).toHaveCount(2);
  await expect(page.getByTestId('income-suggestion').filter({ hasText: 'Студия' })).toHaveCount(1);
  await expect(page.getByTestId('income-suggestion').filter({ hasText: 'Консультация' })).toHaveCount(1);
  await expect(page.getByTestId('expense-suggestion')).toHaveCount(1);
  await expect(page.getByTestId('expense-suggestion')).toContainText('материалы');
  await page.getByTestId('income-suggestion').filter({ hasText: 'Студия' }).click();
  await expect(page.getByTestId('income-description')).toHaveValue('Студия');
  await expect(page.getByTestId('income-suggestion')).toHaveCount(1);
  await page.getByRole('button', { name: 'Отмена' }).click();

  await page.getByRole('link', { name: 'Сводка' }).click();
  await expect(page).toHaveURL(/\/summary$/);
  await expect(page.getByRole('button', { name: 'Текущий период' })).toBeVisible();
  const breakdown = page.getByTestId('source-breakdown');
  await expect(breakdown).toContainText('Студия');
  await expect(breakdown).toContainText('Консультация');
  await expect(page.locator('.stat-card').filter({ hasText: 'Доход' }).first()).toContainText('2 000');
  const tooltip = page.locator('[data-testid="bar-tooltip"]').last();
  await expect(tooltip).toContainText('доход');
  await expect(tooltip).toContainText('расход');
  await expect(tooltip).toContainText('часы');
  await expect(tooltip).toContainText('₽/ч');
  await expect(tooltip).toContainText('чистый доход');
  await expect(page.getByTestId('export-xlsx')).toBeVisible();
  await page.getByTestId('export-xlsx').click();
  await expect(page.getByTestId('export-xlsx-modal')).toBeVisible();
  await expectDialogCentered(page);
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByTestId('export-confirm').click(),
  ]);
  expect(download.suggestedFilename()).toMatch(/^income-\d{4}-\d{2}\.xlsx$/);
  await expect(page.getByTestId('export-xlsx-modal')).toHaveCount(0);
});

test('валидация пустой записи, дата по умолчанию и тема в настройках', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('open-entry-empty').click();
  const today = await page.evaluate(() => {
    const date = new Date();
    const pad = (value: number) => String(value).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  });
  await expect(page.getByTestId('entry-date')).toHaveValue(today);
  const [year, month, day] = today.split('-');
  await expect(page.getByTestId('date-display')).toHaveText(`${day}.${month}.${year}`);
  await page.locator('.modal-overlay').click({ position: { x: 5, y: 5 } });
  await expect(page.getByTestId('entry-form')).toBeVisible();
  await page.getByTestId('entry-save').click();
  await expect(page.getByTestId('entry-form')).toContainText('хотя бы один доход или расход');

  await page.getByRole('button', { name: 'Отмена' }).click();
  await page.getByRole('link', { name: 'Настройки' }).click();
  await page.getByTestId('theme').click();
  await page.getByRole('option', { name: 'Тёмная' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('сортировка таблицы и календарь рабочих дней', async ({ page }) => {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, '0');
  const month = `${now.getFullYear()}-${pad(now.getMonth() + 1)}`;
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const date = (day: number) => `${month}-${pad(day)}`;

  const data = {
    version: 4,
    entries: [
      {
        id: 'a',
        date: date(3),
        incomes: [{ id: 'ia', amount: 500, hours: 1, comment: 'Студия' }],
        expenses: [{ id: 'ea', amount: 100, comment: 'материалы' }],
        note: '',
      },
      {
        id: 'b',
        date: date(5),
        incomes: [{ id: 'ib', amount: 1500, hours: 2, comment: 'Консультация' }],
        expenses: [],
        note: '',
      },
      {
        id: 'c',
        date: date(7),
        incomes: [],
        expenses: [{ id: 'ec', amount: 200, comment: 'транспорт' }],
        note: '',
      },
    ],
    settings: { theme: 'system' },
  };
  await page.addInitScript((value) => {
    if (!localStorage.getItem('income-tracker:v4')) {
      localStorage.setItem('income-tracker:v4', JSON.stringify(value));
    }
  }, data);
  await page.goto('/');

  await expect(page.getByTestId('entry-row').first()).toHaveAttribute('data-date', date(3));
  await page.getByTestId('sort-income-amount').click();
  await expect(page.getByTestId('entry-row').first()).toHaveAttribute('data-date', date(7));
  await page.getByTestId('sort-income-amount').click();
  await expect(page.getByTestId('entry-row').first()).toHaveAttribute('data-date', date(5));
  await page.getByTestId('sort-income-amount').click();
  await expect(page.getByTestId('entry-row').first()).toHaveAttribute('data-date', date(3));

  await page.getByTestId('open-calendar').click();
  const modal = page.getByTestId('work-calendar');
  await expect(modal).toBeVisible();
  await expectDialogCentered(page);
  await expect(page.getByRole('dialog')).toContainText('Календарь рабочих дней');
  await expect(page.getByTestId('calendar-stats')).toContainText('Рабочих дней: 2');
  await expect(page.getByTestId('calendar-stats')).toContainText(`Выходных: ${daysInMonth - 2}`);
  await expect(page.getByTestId(`calendar-day-${date(3)}`)).toHaveClass(/is-working/);
  await expect(page.getByTestId(`calendar-day-${date(7)}`)).toHaveClass(/is-off/);

  await page.getByTestId(`calendar-day-${date(4)}`).click();
  await expect(page.getByTestId(`calendar-day-${date(4)}`)).toHaveClass(/is-working/);
  await expect(page.getByTestId('calendar-save')).toBeVisible();
  await page.getByTestId('calendar-save').click();
  await expect(page.getByTestId('calendar-save')).toHaveCount(0);
  await page.reload();
  await page.getByTestId('open-calendar').click();
  await expect(page.getByTestId(`calendar-day-${date(4)}`)).toHaveClass(/is-working/);
  await page.locator('.modal-overlay').click({ position: { x: 5, y: 5 } });
  await expect(page.getByTestId('work-calendar')).toHaveCount(0);
});

function monthTitle(month: string): string {
  const raw = format(new Date(`${month}-01T00:00:00`), 'LLLL yyyy', { locale: ru });
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

test('подсказки за два месяца и Excel-сводка за период', async ({ page }) => {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, '0');
  const currentMonth = `${now.getFullYear()}-${pad(now.getMonth() + 1)}`;
  const previousMonth = format(subMonths(now, 1), 'yyyy-MM');
  const oldMonth = format(subMonths(now, 2), 'yyyy-MM');
  const date = (month: string, day: number) => `${month}-${pad(day)}`;

  const data = {
    version: 4,
    entries: [
      {
        id: 'old',
        date: date(oldMonth, 3),
        incomes: [{ id: 'i-old', amount: 100, hours: 1, comment: 'Старый' }],
        expenses: [],
        note: '',
      },
      {
        id: 'prev',
        date: date(previousMonth, 5),
        incomes: [{ id: 'i-prev', amount: 1000, hours: 2, comment: 'Прошлый' }],
        expenses: [{ id: 'e-prev', amount: 100, comment: 'материалы' }],
        note: '',
      },
      {
        id: 'current',
        date: date(currentMonth, 7),
        incomes: [{ id: 'i-now', amount: 2000, hours: 3, comment: 'Текущий' }],
        expenses: [],
        note: '',
      },
    ],
    settings: { theme: 'system' },
  };
  await page.addInitScript((value) => {
    if (!localStorage.getItem('income-tracker:v4')) {
      localStorage.setItem('income-tracker:v4', JSON.stringify(value));
    }
  }, data);
  await page.goto('/');

  await page.getByTestId('open-entry').click();
  const suggestions = page.getByTestId('income-suggestion');
  await expect(suggestions).toHaveCount(2);
  await expect(suggestions.filter({ hasText: 'Текущий' })).toHaveCount(1);
  await expect(suggestions.filter({ hasText: 'Прошлый' })).toHaveCount(1);
  await expect(suggestions.filter({ hasText: 'Старый' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Отмена' }).click();

  await page.getByRole('link', { name: 'Сводка' }).click();
  await page.getByTestId('export-xlsx').click();
  const modal = page.getByTestId('export-xlsx-modal');
  await expect(modal).toBeVisible();
  await expectDialogCentered(page);

  await modal.getByText('Несколько месяцев', { exact: true }).click();
  await expect(modal).toContainText('Листов в файле: 2');

  const selectMonthByKey = async (testId: string, key: 'ArrowUp' | 'ArrowDown') => {
    await page.getByTestId(testId).click();
    await page.keyboard.press(key);
    await page.keyboard.press('Enter');
    await expect(page.locator('.el-select-dropdown:visible')).toHaveCount(0);
  };

  await selectMonthByKey('export-from', 'ArrowDown');
  await expect(modal).toContainText('Выберите период минимум из двух месяцев');
  await expect(page.getByTestId('export-confirm')).toBeDisabled();

  await selectMonthByKey('export-to', 'ArrowUp');
  await expect(modal).toContainText('Начало периода не может быть позже конца');

  await selectMonthByKey('export-from', 'ArrowUp');
  await selectMonthByKey('export-to', 'ArrowDown');
  await expect(modal).toContainText('Листов в файле: 2');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByTestId('export-confirm').click(),
  ]);
  expect(download.suggestedFilename()).toBe(`income-${previousMonth}_${currentMonth}.xlsx`);
  const path = await download.path();
  const files = unzipSync(new Uint8Array(await readFile(path)));
  const workbook = strFromU8(files['xl/workbook.xml']!);
  const sharedStrings = strFromU8(files['xl/sharedStrings.xml']!);
  const sheet1 = strFromU8(files['xl/worksheets/sheet1.xml']!);
  const sheet2 = strFromU8(files['xl/worksheets/sheet2.xml']!);
  expect(workbook).toContain(`name="${monthTitle(previousMonth)}"`);
  expect(workbook).toContain(`name="${monthTitle(currentMonth)}"`);
  expect(sharedStrings).toContain(`Сводка за ${monthTitle(previousMonth)}`);
  expect(sharedStrings).toContain(`Записи за ${monthTitle(currentMonth)}`);
  expect(sheet1).toContain('<v>1000</v>');
  expect(sheet2).toContain('<v>2000</v>');
  expect(files['xl/worksheets/sheet3.xml']).toBeUndefined();

  await page.getByTestId('export-xlsx').click();
  await expect(page.getByTestId('export-xlsx-modal')).toBeVisible();
  await page.locator('.modal-overlay').click({ position: { x: 5, y: 5 } });
  await expect(page.getByTestId('export-xlsx-modal')).toHaveCount(0);
});
