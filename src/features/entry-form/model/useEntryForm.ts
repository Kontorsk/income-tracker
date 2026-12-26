import { computed, ref } from 'vue';
import { MAX_AMOUNT, MAX_COMMENT_LENGTH, maxHoursForDate } from '@/entities/entry';
import type { DayEntry } from '@/entities/entry';
import {
  formatNumberInput,
  isValidDateString,
  parseNumberInput,
} from '@/shared/lib/time';
import { uniqueSuggestions } from '@/shared/lib/suggestions';

export interface IncomeRow {
  key: string;
  id?: string;
  amount: string;
  hours: string;
  comment: string;
}

export interface ExpenseRow {
  key: string;
  id?: string;
  amount: string;
  comment: string;
}

export interface ParsedIncome {
  id?: string;
  amount: number;
  hours: number | null;
  comment: string;
}

export interface ParsedExpense {
  id?: string;
  amount: number;
  comment: string;
}

export interface EntryFormSavePayload {
  id?: string;
  date: string;
  incomes: ParsedIncome[];
  expenses: ParsedExpense[];
  note: string;
}

export function useEntryForm(props: {
  entry?: DayEntry | null;
  defaultDate: string;
  incomeSuggestions?: string[];
  expenseSuggestions?: string[];
}) {
  let rowCounter = 0;
  const nextRowKey = (): string => {
    rowCounter += 1;
    return `row-${rowCounter}`;
  };

  const emptyIncomeRow = (): IncomeRow => ({
    key: nextRowKey(),
    amount: '',
    hours: '',
    comment: '',
  });

  const emptyExpenseRow = (): ExpenseRow => ({
    key: nextRowKey(),
    amount: '',
    comment: '',
  });

  const date = ref(props.entry?.date ?? props.defaultDate);
  const incomeRows = ref<IncomeRow[]>(
    props.entry && props.entry.incomes.length > 0
      ? props.entry.incomes.map((item) => ({
          key: nextRowKey(),
          id: item.id,
          amount: formatNumberInput(item.amount),
          hours: item.hours !== null ? formatNumberInput(item.hours) : '',
          comment: item.comment,
        }))
      : [emptyIncomeRow()],
  );
  const expenseRows = ref<ExpenseRow[]>(
    props.entry && props.entry.expenses.length > 0
      ? props.entry.expenses.map((item) => ({
          key: nextRowKey(),
          id: item.id,
          amount: formatNumberInput(item.amount),
          comment: item.comment,
        }))
      : [emptyExpenseRow()],
  );

  const parsed = computed(() => {
    const incomes: ParsedIncome[] = [];
    const expenses: ParsedExpense[] = [];
    let error: string | null = null;
    const maxHours = maxHoursForDate(date.value);
    let totalHours = 0;

    for (const row of incomeRows.value) {
      const amount = parseNumberInput(row.amount);
      const hours = parseNumberInput(row.hours);
      const comment = row.comment.trim();
      const isEmpty =
        comment === '' &&
        (amount === 0 || amount === null) &&
        (hours === 0 || hours === null);
      if (isEmpty) continue;

      if (comment.length > MAX_COMMENT_LENGTH) {
        error ||= 'Описание дохода слишком длинное';
        continue;
      }
      if (amount === null || amount < 0) {
        error ||= 'Некорректная сумма дохода';
        continue;
      }
      if (amount === 0) {
        error ||= 'Укажите сумму дохода';
        continue;
      }
      if (amount > MAX_AMOUNT) {
        error ||= 'Сумма дохода слишком большая';
        continue;
      }
      if (hours === null || hours < 0) {
        error ||= 'Некорректные часы';
        continue;
      }
      if (hours > maxHours || totalHours + hours > maxHours) {
        error ||= 'Слишком много часов';
        continue;
      }
      if (hours > 0) totalHours += hours;
      incomes.push({
        ...(row.id ? { id: row.id } : {}),
        amount,
        hours: hours > 0 ? hours : null,
        comment,
      });
    }

    for (const row of expenseRows.value) {
      const amount = parseNumberInput(row.amount);
      const comment = row.comment.trim();
      const isEmpty = (amount === 0 || amount === null) && comment === '';
      if (isEmpty) continue;

      if (comment.length > MAX_COMMENT_LENGTH) {
        error ||= 'Описание расхода слишком длинное';
        continue;
      }
      if (amount === null || amount < 0) {
        error ||= 'Некорректная сумма расхода';
        continue;
      }
      if (amount === 0) {
        error ||= 'Укажите сумму расхода';
        continue;
      }
      if (amount > MAX_AMOUNT) {
        error ||= 'Сумма расхода слишком большая';
        continue;
      }
      expenses.push({
        ...(row.id ? { id: row.id } : {}),
        amount,
        comment,
      });
    }

    if (!error && incomes.length === 0 && expenses.length === 0) {
      error = 'Добавьте хотя бы один доход или расход с суммой';
    }

    return { incomes, expenses, error };
  });

  const availableIncomeSuggestions = computed(() => {
    const used = new Set(
      incomeRows.value.map((row) => row.comment.trim().toLowerCase()).filter(Boolean),
    );
    return uniqueSuggestions(props.incomeSuggestions ?? [])
      .filter((suggestion) => !used.has(suggestion.toLowerCase()))
      .slice(0, 4);
  });

  const availableExpenseSuggestions = computed(() => {
    const used = new Set(
      expenseRows.value.map((row) => row.comment.trim().toLowerCase()).filter(Boolean),
    );
    return uniqueSuggestions(props.expenseSuggestions ?? [])
      .filter((suggestion) => !used.has(suggestion.toLowerCase()))
      .slice(0, 4);
  });

  function addIncomeRow(): void {
    incomeRows.value.push(emptyIncomeRow());
  }

  function removeIncomeRow(key: string): void {
    incomeRows.value =
      incomeRows.value.length === 1
        ? [emptyIncomeRow()]
        : incomeRows.value.filter((row) => row.key !== key);
  }

  function addExpenseRow(): void {
    expenseRows.value.push(emptyExpenseRow());
  }

  function removeExpenseRow(key: string): void {
    expenseRows.value =
      expenseRows.value.length === 1
        ? [emptyExpenseRow()]
        : expenseRows.value.filter((row) => row.key !== key);
  }

  function updateIncomeRow(key: string, patch: Partial<IncomeRow>): void {
    const row = incomeRows.value.find((item) => item.key === key);
    if (row) Object.assign(row, patch);
  }

  function updateExpenseRow(key: string, patch: Partial<ExpenseRow>): void {
    const row = expenseRows.value.find((item) => item.key === key);
    if (row) Object.assign(row, patch);
  }

  function applyIncomeSuggestion(suggestion: string): void {
    const row = incomeRows.value.find((item) => item.comment.trim() === '');
    if (row) {
      row.comment = suggestion;
      return;
    }
    const created = emptyIncomeRow();
    created.comment = suggestion;
    incomeRows.value.push(created);
  }

  function applyExpenseSuggestion(suggestion: string): void {
    const row = expenseRows.value.find((item) => item.comment.trim() === '');
    if (row) {
      row.comment = suggestion;
      return;
    }
    const created = emptyExpenseRow();
    created.comment = suggestion;
    expenseRows.value.push(created);
  }

  function validate(): string | null {
    if (!isValidDateString(date.value)) return 'Укажите корректную дату';
    return parsed.value.error;
  }

  return {
    date,
    incomeRows,
    expenseRows,
    parsed,
    availableIncomeSuggestions,
    availableExpenseSuggestions,
    addIncomeRow,
    removeIncomeRow,
    addExpenseRow,
    removeExpenseRow,
    updateIncomeRow,
    updateExpenseRow,
    applyIncomeSuggestion,
    applyExpenseSuggestion,
    validate,
  };
}
