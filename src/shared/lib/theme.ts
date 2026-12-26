export type ThemeMode = 'system' | 'light' | 'dark';

export function resolveTheme(mode: ThemeMode, prefersDark: boolean): 'light' | 'dark' {
  if (mode === 'system') return prefersDark ? 'dark' : 'light';
  return mode;
}

export function applyTheme(
  mode: ThemeMode,
  doc: Document = document,
  matchMedia: (query: string) => MediaQueryList = window.matchMedia.bind(window),
): () => void {
  const media = matchMedia('(prefers-color-scheme: dark)');
  const update = (): void => {
    const resolved = resolveTheme(mode, media.matches);
    doc.documentElement.dataset.theme = resolved;
    doc.documentElement.classList?.toggle('dark', resolved === 'dark');
  };
  update();
  media.addEventListener?.('change', update);
  return () => media.removeEventListener?.('change', update);
}
