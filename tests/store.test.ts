import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createEmptyData } from '@/entities/entry';
import { saveToStorage, STORAGE_KEY } from '@/entities/entry';
import { useIncomeStore, type EntryInput } from '@/entities/entry';

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
});

function makeInput(overrides: Partial<EntryInput> = {}): EntryInput {
  return {
    date: '2026-12-03',
    incomes: [
      { amount: 1895.48, hours: 3.25, comment: 'Студия' },
      { amount: 500, hours: null, comment: 'Консультация' },
    ],
    expenses: [{ amount: 100, comment: 'материалы' }],
    note: 'смена',
    ...overrides,
  };
}

describe('income store', () => {
  it('создаёт запись с несколькими доходами (с часами и без) и расходами', () => {
    const store = useIncomeStore();
    store.setMonth('2026-12');
    const created = store.saveEntry(makeInput());
    expect(created.note).toBe('смена');
    expect(created.incomes).toHaveLength(2);
    expect(created.incomes[0]).toMatchObject({ amount: 1895.48, hours: 3.25, comment: 'Студия' });
    expect(created.incomes[1]).toMatchObject({ amount: 500, hours: null, comment: 'Консультация' });
    expect(created.expenses).toEqual([
      { id: expect.any(String), amount: 100, comment: 'материалы' },
    ]);
    expect(store.monthEntries).toHaveLength(1);
    expect(store.monthSummary.incomeTotal).toBe(2395.48);
    expect(store.monthSummary.expenseTotal).toBe(100);
    expect(store.monthSummary.grossHourly).toBe(737.07);
  });

  it('игнорирует пустые строки, а часы 0 превращает в null', () => {
    const store = useIncomeStore();
    const created = store.saveEntry(
      makeInput({
        incomes: [
          { amount: 0, hours: null, comment: '' },
          { amount: 1000, hours: 0, comment: 'Студия' },
        ],
        expenses: [{ amount: 0, comment: '' }],
      }),
    );
    expect(created.incomes).toEqual([
      { id: expect.any(String), amount: 1000, hours: null, comment: 'Студия' },
    ]);
    expect(created.expenses).toEqual([]);
  });

  it('валидирует обязательные суммы и отрицательные значения', () => {
    const store = useIncomeStore();
    expect(() =>
      store.saveEntry(makeInput({ incomes: [], expenses: [] })),
    ).toThrow(/хотя бы один доход или расход/);
    expect(() =>
      store.saveEntry(makeInput({ incomes: [{ amount: 0, hours: null, comment: 'Студия' }], expenses: [] })),
    ).toThrow(/Укажите сумму дохода/);
    expect(() =>
      store.saveEntry(makeInput({ incomes: [{ amount: -5, hours: null, comment: '' }], expenses: [] })),
    ).toThrow(/Некорректная сумма дохода/);
    expect(() =>
      store.saveEntry(makeInput({ incomes: [{ amount: 100, hours: -1, comment: '' }], expenses: [] })),
    ).toThrow(/Некорректные часы/);
    expect(() =>
      store.saveEntry(makeInput({ incomes: [], expenses: [{ amount: 0, comment: 'материалы' }] })),
    ).toThrow(/Укажите сумму расхода/);
    expect(() =>
      store.saveEntry(makeInput({ date: '2026-02-30' })),
    ).toThrow(/дату/);
  });

  it('ограничивает длину описаний, суммы и часы', () => {
    const store = useIncomeStore();
    expect(() =>
      store.saveEntry(makeInput({ incomes: [{ amount: 100, hours: null, comment: 'x'.repeat(101) }], expenses: [] })),
    ).toThrow(/слишком длинное/);
    expect(() =>
      store.saveEntry(makeInput({ incomes: [{ amount: 10_000_000, hours: null, comment: '' }], expenses: [] })),
    ).toThrow(/слишком большая/);
    expect(() =>
      store.saveEntry(makeInput({ incomes: [{ amount: 100, hours: 1000, comment: '' }], expenses: [] })),
    ).toThrow(/Слишком много часов/);
    expect(() =>
      store.saveEntry(
        makeInput({
          incomes: [
            { amount: 100, hours: 700, comment: 'Студия' },
            { amount: 100, hours: 45, comment: 'Орбита' },
          ],
          expenses: [],
        }),
      ),
    ).toThrow(/Слишком много часов/);
    expect(() =>
      store.saveEntry(makeInput({ incomes: [], expenses: [{ amount: 10_000_000, comment: '' }] })),
    ).toThrow(/слишком большая/);
    expect(() =>
      store.saveEntry(makeInput({ incomes: [], expenses: [{ amount: 100, comment: 'x'.repeat(101) }] })),
    ).toThrow(/слишком длинное/);
  });

  it('отклоняет дубликат даты, редактирует и удаляет запись', () => {
    const store = useIncomeStore();
    const created = store.saveEntry(makeInput());
    expect(() => store.saveEntry(makeInput({ note: 'дубль' }))).toThrow(/уже есть/);

    store.saveEntry(
      makeInput({
        incomes: [{ amount: 2500, hours: 5, comment: '' }],
        expenses: [{ amount: 200, comment: 'материалы' }, { amount: 50, comment: 'транспорт' }],
      }),
      created.id,
    );
    expect(store.monthSummary.incomeTotal).toBe(2500);
    expect(store.monthSummary.expenseTotal).toBe(250);
    expect(store.monthEntries[0]?.expenses).toHaveLength(2);

    expect(store.deleteEntry(created.id)).toBe(true);
    expect(store.deleteEntry(created.id)).toBe(false);
    expect(store.entries).toHaveLength(0);
  });

  it('поддерживает навигацию по месяцам, тему, бэкап и сброс', () => {
    const store = useIncomeStore();
    store.setMonth('2026-12');
    store.nextMonth();
    expect(store.selectedMonth).toBe('2027-01');
    store.prevMonth();
    expect(store.selectedMonth).toBe('2026-12');

    store.setTheme('dark');
    expect(store.settings.theme).toBe('dark');
    store.saveEntry(makeInput());
    const backup = store.exportBackup();
    store.resetAll();
    expect(store.entries).toHaveLength(0);
    expect(store.importBackup(backup).ok).toBe(true);
    expect(store.entries).toHaveLength(1);
    expect(store.importBackup('{"version":4}').ok).toBe(false);
  });

  it('сохраняет ручные отметки рабочих дней и восстанавливает их', () => {
    const store = useIncomeStore();
    store.setCalendarOverrides({ '2026-12-03': false, '2026-12-04': true });
    expect(store.calendarOverrides).toEqual({ '2026-12-03': false, '2026-12-04': true });
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as {
      settings?: { calendarOverrides?: Record<string, boolean> };
    };
    expect(stored.settings?.calendarOverrides).toEqual({ '2026-12-03': false, '2026-12-04': true });

    setActivePinia(createPinia());
    const fresh = useIncomeStore();
    expect(fresh.calendarOverrides).toEqual({ '2026-12-03': false, '2026-12-04': true });
  });

  it('восстанавливает данные из localStorage при новом инстансе', () => {
    const data = createEmptyData();
    data.entries.push({
      id: 'saved',
      date: '2026-12-03',
      incomes: [{ id: 'i1', amount: 100, hours: 1, comment: '' }],
      expenses: [],
      note: '',
    });
    saveToStorage(data);
    setActivePinia(createPinia());
    const store = useIncomeStore();
    expect(store.entries).toHaveLength(1);
    expect(store.entries[0]?.id).toBe('saved');
    expect(localStorage.getItem(STORAGE_KEY)).toBeTruthy();
  });
});
