import { describe, expect, it, vi } from 'vitest';
import { applyTheme, resolveTheme } from '@/shared/lib/theme';

describe('theme', () => {
  it('резолвит системную тему', () => {
    expect(resolveTheme('system', true)).toBe('dark');
    expect(resolveTheme('system', false)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
    expect(resolveTheme('light', true)).toBe('light');
  });

  it('выставляет data-theme и реагирует на изменение системной темы', () => {
    const listeners: Array<() => void> = [];
    const media = {
      matches: false,
      addEventListener: vi.fn((_event: string, cb: () => void) => listeners.push(cb)),
      removeEventListener: vi.fn(),
    };
    const doc = { documentElement: { dataset: {} as Record<string, string> } } as unknown as Document;
    const cleanup = applyTheme('system', doc, () => media as unknown as MediaQueryList);
    expect(doc.documentElement.dataset.theme).toBe('light');
    media.matches = true;
    listeners.forEach((cb) => cb());
    expect(doc.documentElement.dataset.theme).toBe('dark');
    cleanup();
    expect(media.removeEventListener).toHaveBeenCalled();
  });
});
