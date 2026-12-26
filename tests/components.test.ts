import { nextTick } from 'vue';
import { mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { describe, expect, it, vi } from 'vitest';
import BarChart from '@/widgets/bar-chart/ui/BarChart.vue';
import EntryFormModal from '@/features/entry-form/ui/EntryFormModal.vue';
import MonthNav from '@/widgets/month-nav/ui/MonthNav.vue';
import WorkCalendarModal from '@/features/work-calendar/ui/WorkCalendarModal.vue';
import type { DayEntry } from '@/entities/entry';

const existing: DayEntry = {
  id: 'entry-1',
  date: '2026-12-03',
  incomes: [{ id: 'inc-1', comment: 'Студия', amount: 1895.48, hours: 3.25 }],
  expenses: [{ id: 'exp-1', amount: 500, comment: 'материалы' }],
  note: 'смена',
};

describe('EntryFormModal', () => {
  it('требует хотя бы один доход или расход с суммой и не сохраняет пустую запись', async () => {
    const wrapper = mount(EntryFormModal, { props: { defaultDate: '2026-12-03' } });
    await nextTick();
    await wrapper.get('form').trigger('submit');
    expect(wrapper.text()).toContain('хотя бы один доход или расход');
    expect(wrapper.emitted('save')).toBeFalsy();
  });

  it('добавляет несколько доходов (включая без часов и описания) и расход с описанием', async () => {
    const wrapper = mount(EntryFormModal, { props: { defaultDate: '2026-12-03' } });
    await nextTick();

    await wrapper.get('[data-testid="income-description"]').setValue('Студия');
    await wrapper.get('[data-testid="income-amount"]').setValue('1000');
    await wrapper.get('[data-testid="income-hours"]').setValue('2');

    await wrapper.get('[data-testid="add-income"]').trigger('click');
    await wrapper.get('[data-testid="income-description-1"]').setValue('Консультация');
    await wrapper.get('[data-testid="income-amount-1"]').setValue('500');

    await wrapper.get('[data-testid="add-income"]').trigger('click');
    await wrapper.get('[data-testid="income-amount-2"]').setValue('250');

    await wrapper.get('[data-testid="expense-amount"]').setValue('300');
    await wrapper.get('[data-testid="expense-description"]').setValue('материалы');
    await wrapper.get('[data-testid="add-expense"]').trigger('click');
    await wrapper.get('[data-testid="expense-amount-1"]').setValue('100');
    await wrapper.get('[data-testid="expense-description-1"]').setValue('транспорт');

    await wrapper.get('form').trigger('submit');
    expect(wrapper.emitted('save')?.[0]?.[0]).toMatchObject({
      date: '2026-12-03',
      incomes: [
        { comment: 'Студия', amount: 1000, hours: 2 },
        { comment: 'Консультация', amount: 500, hours: null },
        { comment: '', amount: 250, hours: null },
      ],
      expenses: [
        { amount: 300, comment: 'материалы' },
        { amount: 100, comment: 'транспорт' },
      ],
    });
  });

  it('валидирует сумму дохода, часы, сумму расхода и отрицательные значения', async () => {
    const wrapper = mount(EntryFormModal, { props: { defaultDate: '2026-12-03' } });
    await nextTick();

    // Описание заполнено, суммы нет — строка считается заполненной и требует сумму.
    await wrapper.get('[data-testid="income-description"]').setValue('Студия');
    await wrapper.get('form').trigger('submit');
    expect(wrapper.text()).toContain('Укажите сумму дохода');

    await wrapper.get('[data-testid="income-amount"]').setValue('-5');
    await wrapper.get('form').trigger('submit');
    expect(wrapper.text()).toContain('Некорректная сумма дохода');

    await wrapper.get('[data-testid="income-amount"]').setValue('100');
    await wrapper.get('[data-testid="income-hours"]').setValue('-1');
    await wrapper.get('form').trigger('submit');
    expect(wrapper.text()).toContain('Некорректные часы');

    await wrapper.get('[data-testid="income-hours"]').setValue('');
    await wrapper.get('[data-testid="income-description"]').setValue('');
    await wrapper.get('[data-testid="income-amount"]').setValue('');
    await wrapper.get('[data-testid="expense-amount"]').setValue('-5');
    await wrapper.get('form').trigger('submit');
    expect(wrapper.text()).toContain('Некорректная сумма расхода');

    await wrapper.get('[data-testid="expense-amount"]').setValue('100');
    await wrapper.get('[data-testid="expense-description"]').setValue('материалы');
    await wrapper.get('[data-testid="expense-amount"]').setValue('');
    await wrapper.get('form').trigger('submit');
    expect(wrapper.text()).toContain('Укажите сумму расхода');
    expect(wrapper.emitted('save')).toBeFalsy();
  });

  it('в режиме редактирования заполняет строки, спрашивает подтверждение и удаляет запись', async () => {
    const wrapper = mount(EntryFormModal, {
      props: { entry: existing, defaultDate: existing.date },
    });
    await nextTick();
    expect(wrapper.text()).toContain('Редактирование записи');
    expect((wrapper.get('[data-testid="income-description"]').element as HTMLInputElement).value).toBe('Студия');
    expect((wrapper.get('[data-testid="expense-description"]').element as HTMLInputElement).value).toBe('материалы');

    await wrapper.get('[data-testid="entry-delete"]').trigger('click');
    expect(wrapper.emitted('delete')).toBeFalsy();
    expect(wrapper.get('[data-testid="delete-popover"]').text()).toContain('Удалить запись?');

    await wrapper.get('[data-testid="entry-delete-cancel"]').trigger('click');
    expect(wrapper.find('[data-testid="delete-popover"]').exists()).toBe(false);
    expect(wrapper.emitted('delete')).toBeFalsy();

    await wrapper.get('[data-testid="entry-delete"]').trigger('click');
    await wrapper.get('[data-testid="entry-delete-confirm"]').trigger('click');
    expect(wrapper.emitted('delete')?.[0]).toEqual(['entry-1']);
  });

  it('подсказывает только ранее использованные описания и убирает использованную подсказку', async () => {
    const wrapper = mount(EntryFormModal, {
      props: {
        defaultDate: '2026-12-03',
        incomeSuggestions: ['Студия', 'Орбита'],
        expenseSuggestions: ['материалы', 'транспорт'],
      },
    });
    await nextTick();

    const incomeChips = () => wrapper.findAll('[data-testid="income-suggestion"]');
    expect(incomeChips().map((chip) => chip.text().trim())).toEqual(['Студия', 'Орбита']);
    await incomeChips()[0]!.trigger('click');
    expect((wrapper.get('[data-testid="income-description"]').element as HTMLInputElement).value).toBe('Студия');
    expect(incomeChips().map((chip) => chip.text().trim())).toEqual(['Орбита']);

    const expenseChips = () => wrapper.findAll('[data-testid="expense-suggestion"]');
    expect(expenseChips().map((chip) => chip.text().trim())).toEqual(['материалы', 'транспорт']);
    await expenseChips()[0]!.trigger('click');
    expect((wrapper.get('[data-testid="expense-description"]').element as HTMLInputElement).value).toBe('материалы');
    expect(expenseChips().map((chip) => chip.text().trim())).toEqual(['транспорт']);
  });

  it('показывает плейсхолдеры и лимиты полей и не закрывается кликом по оверлею', async () => {
    const wrapper = mount(EntryFormModal, { props: { defaultDate: '2026-12-03' } });
    await nextTick();
    expect((wrapper.get('[data-testid="income-description"]').element as HTMLInputElement).placeholder).toBe(
      'например, Студия',
    );
    expect((wrapper.get('[data-testid="expense-description"]').element as HTMLInputElement).placeholder).toBe(
      'например, материалы',
    );
    expect((wrapper.get('[data-testid="income-hours"]').element as HTMLInputElement).placeholder).toBe('0');
    expect(wrapper.findAll('[data-testid="income-suggestion"]')).toHaveLength(0);
    expect(wrapper.findAll('[data-testid="expense-suggestion"]')).toHaveLength(0);
    expect((wrapper.get('[data-testid="income-description"]').element as HTMLInputElement).maxLength).toBe(100);
    expect((wrapper.get('[data-testid="expense-description"]').element as HTMLInputElement).maxLength).toBe(100);
    expect((wrapper.get('[data-testid="income-amount"]').element as HTMLInputElement).maxLength).toBe(12);
    expect((wrapper.get('[data-testid="expense-amount"]').element as HTMLInputElement).maxLength).toBe(12);
    expect((wrapper.get('[data-testid="income-hours"]').element as HTMLInputElement).maxLength).toBe(8);
    expect(wrapper.findAll('.modal-actions button').map((button) => button.text().trim())).toEqual([
      'Сохранить',
      'Отмена',
    ]);

    await wrapper.get('.modal-overlay').trigger('click');
    expect(wrapper.emitted('close')).toBeFalsy();
  });

  it('валидирует лимиты длины описаний, суммы и часов', async () => {
    const wrapper = mount(EntryFormModal, { props: { defaultDate: '2026-12-03' } });
    await nextTick();
    await wrapper.get('[data-testid="income-description"]').setValue('x'.repeat(101));
    await wrapper.get('[data-testid="income-amount"]').setValue('10000000');
    await wrapper.get('form').trigger('submit');
    expect(wrapper.text()).toContain('Описание дохода слишком длинное');

    await wrapper.get('[data-testid="income-description"]').setValue('');
    await wrapper.get('form').trigger('submit');
    expect(wrapper.text()).toContain('Сумма дохода слишком большая');

    await wrapper.get('[data-testid="income-amount"]').setValue('100');
    await wrapper.get('[data-testid="income-hours"]').setValue('1000');
    await wrapper.get('form').trigger('submit');
    expect(wrapper.text()).toContain('Слишком много часов');
    expect(wrapper.emitted('save')).toBeFalsy();
  });

  it('показывает ошибку сохранения из внешнего источника внутри формы', async () => {
    const wrapper = mount(EntryFormModal, {
      props: { defaultDate: '2026-12-03', externalError: 'На эту дату уже есть запись' },
    });
    await nextTick();
    expect(wrapper.get('.form-error').text()).toBe('На эту дату уже есть запись');
  });

  it('показывает ДД.ММ.ГГГГ при пустой дате и открывает календарь по клику на поле', async () => {
    const wrapper = mount(EntryFormModal, { props: { defaultDate: '' } });
    await nextTick();
    expect(wrapper.get('[data-testid="date-display"]').text()).toBe('ДД.ММ.ГГГГ');

    const input = wrapper.get('[data-testid="entry-date"]').element as HTMLInputElement;
    const showPicker = vi.fn();
    Object.defineProperty(input, 'showPicker', { value: showPicker, configurable: true });
    await wrapper.get('[data-testid="entry-date"]').trigger('click');
    expect(showPicker).toHaveBeenCalledTimes(1);
  });

  it('ограничивает суммарные часы записи часами месяца даты', async () => {
    const wrapper = mount(EntryFormModal, { props: { defaultDate: '2026-12-03' } });
    await nextTick();
    await wrapper.get('[data-testid="income-description"]').setValue('Студия');
    await wrapper.get('[data-testid="income-amount"]').setValue('100');
    await wrapper.get('[data-testid="income-hours"]').setValue('745');
    await wrapper.get('form').trigger('submit');
    expect(wrapper.text()).toContain('Слишком много часов');
    expect(wrapper.emitted('save')).toBeFalsy();

    await wrapper.get('[data-testid="income-hours"]').setValue('744');
    await wrapper.get('form').trigger('submit');
    expect(wrapper.emitted('save')?.[0]?.[0]).toMatchObject({
      date: '2026-12-03',
      incomes: [{ amount: 100, hours: 744 }],
    });

    const february = mount(EntryFormModal, { props: { defaultDate: '2026-02-10' } });
    await nextTick();
    await february.get('[data-testid="income-description"]').setValue('Студия');
    await february.get('[data-testid="income-amount"]').setValue('100');
    await february.get('[data-testid="income-hours"]').setValue('673');
    await february.get('form').trigger('submit');
    expect(february.text()).toContain('Слишком много часов');
  });
});

describe('MonthNav', () => {
  it('поддерживает подпись кнопки текущего периода', () => {
    const wrapper = mount(MonthNav, {
      props: { todayLabel: 'Текущий период' },
      global: { plugins: [createPinia()] },
    });
    expect(wrapper.get('button.today-btn').text()).toBe('Текущий период');
  });
});

describe('WorkCalendarModal', () => {
  it('показывает рабочие дни по наличию часов и переключает месяцы', async () => {
    const entries: DayEntry[] = [
      {
        id: 'work',
        date: '2026-12-03',
        incomes: [{ id: 'i1', amount: 1000, hours: 2, comment: 'Студия' }],
        expenses: [],
        note: '',
      },
      {
        id: 'off',
        date: '2026-12-05',
        incomes: [],
        expenses: [{ id: 'e1', amount: 300, comment: 'материалы' }],
        note: '',
      },
    ];
    const wrapper = mount(WorkCalendarModal, {
      props: { month: '2026-12', entries },
    });
    await nextTick();
    expect(wrapper.text()).toContain('Календарь рабочих дней');
    expect(wrapper.get('[data-testid="calendar-stats"]').text()).toContain('Рабочих дней: 1');
    expect(wrapper.get('[data-testid="calendar-stats"]').text()).toContain('Выходных: 30');
    expect(wrapper.get('[data-testid="calendar-day-2026-12-03"]').classes()).toContain('is-working');
    expect(wrapper.get('[data-testid="calendar-day-2026-12-03"]').find('.work-cal-hours').exists()).toBe(true);
    expect(wrapper.get('[data-testid="calendar-day-2026-12-03"]').find('.work-cal-hours').text()).toContain('2 ч');
    expect(wrapper.get('[data-testid="calendar-day-2026-12-05"]').classes()).toContain('is-off');
    expect(wrapper.find('[data-testid="calendar-save"]').exists()).toBe(false);

    await wrapper.get('[data-testid="calendar-day-2026-12-03"]').trigger('click');
    const offDayWithHours = wrapper.get('[data-testid="calendar-day-2026-12-03"]');
    expect(offDayWithHours.classes()).toContain('is-off');
    expect(offDayWithHours.find('.work-cal-hours').exists()).toBe(true);
    expect(offDayWithHours.find('.work-cal-hours').text()).toContain('2 ч');
    expect(wrapper.get('[data-testid="calendar-stats"]').text()).toContain('Рабочих дней: 0');
    expect(wrapper.find('[data-testid="calendar-save"]').exists()).toBe(true);

    await wrapper.get('[data-testid="calendar-save"]').trigger('click');
    expect(wrapper.emitted('save')?.[0]?.[0]).toEqual({ '2026-12-03': false });

    await wrapper.get('[data-testid="calendar-day-2026-12-03"]').trigger('click');
    expect(wrapper.get('[data-testid="calendar-day-2026-12-03"]').classes()).toContain('is-working');
    expect(wrapper.find('[data-testid="calendar-save"]').exists()).toBe(false);

    await wrapper.get('[data-testid="calendar-day-2026-12-04"]').trigger('click');
    expect(wrapper.get('[data-testid="calendar-day-2026-12-04"]').classes()).toContain('is-working');
    expect(wrapper.get('[data-testid="calendar-day-2026-12-04"]').find('.work-cal-hours').exists()).toBe(false);
    await wrapper.get('[data-testid="calendar-day-2026-12-04"]').trigger('click');
    expect(wrapper.find('[data-testid="calendar-save"]').exists()).toBe(false);

    await wrapper.get('[data-testid="calendar-next"]').trigger('click');
    expect(wrapper.text()).toContain('Январь 2027');
    expect(wrapper.get('[data-testid="calendar-stats"]').text()).toContain('Рабочих дней: 0');

    await wrapper.get('.modal-head .icon-btn').trigger('click');
    expect(wrapper.emitted('close')).toBeTruthy();
  });
});

describe('BarChart', () => {
  it('показывает подсказку при наведении и пустое состояние', () => {
    const wrapper = mount(BarChart, {
      props: {
        items: [
          { label: 'ноя', value: 1000, hint: 'Ноябрь 2026: доход 2 000, расход 1 000' },
          { label: 'дек', value: 1500, hint: 'Декабрь 2026: доход 2 500, расход 1 000' },
        ],
      },
    });
    expect(wrapper.findAll('[data-testid="bar-tooltip"]')).toHaveLength(2);
    expect(wrapper.text()).toContain('Декабрь 2026: доход 2 500');
    expect(wrapper.find('.bar-item').attributes('tabindex')).toBe('0');

    const empty = mount(BarChart, {
      props: { items: [{ label: 'дек', value: 0, hint: 'Декабрь 2026: пусто' }] },
    });
    expect(empty.find('[data-testid="chart-empty"]').exists()).toBe(true);
    expect(empty.text()).toContain('Нет данных');

    const mixed = mount(BarChart, {
      props: {
        items: [
          { label: 'ноя', value: 0, hint: 'Ноябрь 2026: чистый доход 0 ₽' },
          { label: 'дек', value: 1500, hint: 'Декабрь 2026: доход 2 500' },
        ],
      },
    });
    expect(mixed.findAll('[data-testid="bar-tooltip"]')).toHaveLength(1);
    expect(mixed.find('[data-testid="bar-tooltip"]').text()).toContain('Декабрь 2026');
  });
});
