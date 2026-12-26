import { describe, expect, it } from 'vitest';
import { strFromU8, unzipSync } from 'fflate';
import { createEmptyData, type AppData } from '@/entities/entry';
import { buildReportXlsx } from '@/features/export-xlsx/model/xlsx';

function fixture(): AppData {
  const data = createEmptyData();
  data.entries = [
    {
      id: '1',
      date: '2026-12-03',
      incomes: [
        { id: 'i1', amount: 1895.48, hours: 3.25, comment: 'Студия' },
        { id: 'i2', amount: 500, hours: null, comment: 'Консультация' },
      ],
      expenses: [{ id: 'e1', amount: 300, comment: 'материалы' }],
      note: 'смена',
    },
    {
      id: '2',
      date: '2026-12-12',
      incomes: [{ id: 'i3', amount: 2068, hours: null, comment: 'Консультация' }],
      expenses: [],
      note: '',
    },
  ];
  return data;
}

function unzip(bytes: Uint8Array): Record<string, Uint8Array> {
  return unzipSync(bytes);
}

describe('xlsx export', () => {
  it('формирует корректный контейнер .xlsx', async () => {
    const bytes = await buildReportXlsx(fixture(), ['2026-12']);
    expect(bytes.length).toBeGreaterThan(1000);
    expect(String.fromCharCode(...bytes.slice(0, 2))).toBe('PK');
    const files = unzip(bytes);
    expect(files['xl/workbook.xml']).toBeDefined();
    expect(files['xl/styles.xml']).toBeDefined();
  });

  it('выводит месяц на отдельном листе со сводкой и записями', async () => {
    const files = unzip(await buildReportXlsx(fixture(), ['2026-12']));
    const workbook = strFromU8(files['xl/workbook.xml']!);
    const sharedStrings = strFromU8(files['xl/sharedStrings.xml']!);
    const sheet = strFromU8(files['xl/worksheets/sheet1.xml']!);

    expect(workbook).toContain('name="Декабрь 2026"');
    expect(workbook).not.toContain('Ноябрь 2026');
    expect(files['xl/worksheets/sheet2.xml']).toBeUndefined();
    expect(sharedStrings).toContain('Сводка за Декабрь 2026');
    expect(sharedStrings).toContain('Записи за Декабрь 2026');
    expect(sharedStrings).toContain('Доходы по описаниям');
    expect(sharedStrings).toContain('Расходы по описаниям');
    expect(sharedStrings).toContain('Студия');
    expect(sharedStrings).toContain('Консультация');
    expect(sharedStrings).toContain('материалы');
    expect(sharedStrings).not.toContain('Заметка');
    expect(sharedStrings).not.toContain('Детали');
    expect(sharedStrings).not.toContain('День');
    expect(sharedStrings.indexOf('Итоги месяца')).toBeLessThan(
      sharedStrings.indexOf('Доходы по описаниям'),
    );
    expect(sharedStrings.indexOf('Доходы по описаниям')).toBeLessThan(
      sharedStrings.indexOf('Расходы по описаниям'),
    );
    expect(sheet).toContain('>4463.48<');
    expect(sheet).toContain('>300<');
    expect(sheet).toContain('mergeCell ref="A1:G1"');
  });

  it('выводит каждый месяц диапазона отдельным листом', async () => {
    const data = fixture();
    data.entries.push({
      id: '3',
      date: '2026-11-10',
      incomes: [{ id: 'i4', amount: 1000, hours: 2, comment: 'Студия' }],
      expenses: [],
      note: '',
    });
    const files = unzip(await buildReportXlsx(data, ['2026-12', '2026-11', '2026-12']));
    const workbook = strFromU8(files['xl/workbook.xml']!);
    const sharedStrings = strFromU8(files['xl/sharedStrings.xml']!);
    const sheet1 = strFromU8(files['xl/worksheets/sheet1.xml']!);
    const sheet2 = strFromU8(files['xl/worksheets/sheet2.xml']!);

    expect(files['xl/worksheets/sheet1.xml']).toBeDefined();
    expect(files['xl/worksheets/sheet2.xml']).toBeDefined();
    expect(files['xl/worksheets/sheet3.xml']).toBeUndefined();
    expect(workbook).toContain('name="Ноябрь 2026"');
    expect(workbook).toContain('name="Декабрь 2026"');
    expect(workbook.indexOf('name="Ноябрь 2026"')).toBeLessThan(
      workbook.indexOf('name="Декабрь 2026"'),
    );
    expect(sharedStrings).toContain('Сводка за Ноябрь 2026');
    expect(sharedStrings).toContain('Записи за Ноябрь 2026');
    expect(sharedStrings).toContain('Сводка за Декабрь 2026');
    expect(sharedStrings).toContain('Записи за Декабрь 2026');
    expect(sheet1).toContain('>1000<');
    expect(sheet2).toContain('>4463.48<');
  });

  it('требует хотя бы один корректный месяц', async () => {
    await expect(buildReportXlsx(fixture(), [])).rejects.toThrow(/отчётный период/);
    await expect(buildReportXlsx(fixture(), ['bad'])).rejects.toThrow(/отчётный период/);
  });
});
