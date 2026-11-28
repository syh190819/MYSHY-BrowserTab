import type { ThemeMode, WorkbenchSettings } from './types';

export type ResolvedTheme = 'light' | 'dark';

const DARK_QUERY = '(prefers-color-scheme: dark)';

export function systemPrefersDark(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia(DARK_QUERY).matches;
}

/** 把设置里的三种主题模式收敛成实际生效的 light / dark */
export function resolveTheme(mode: ThemeMode): ResolvedTheme {
  if (mode === 'light' || mode === 'dark') return mode;
  return systemPrefersDark() ? 'dark' : 'light';
}

export function applyTheme(settings: WorkbenchSettings): void {
  const resolved = resolveTheme(settings.theme);
  document.documentElement.dataset.theme = resolved;
  document.documentElement.style.colorScheme = resolved;
  if (settings.bgType === 'image') {
    document.body.style.background = `url("${settings.bgValue}") center / cover no-repeat fixed`;
  } else {
    // 纯色 / 渐变完全交给 CSS 主题变量，避免旧的写死色把浅色主题锁成深底
    document.body.style.background = settings.bgValue || '';
  }
  window.dispatchEvent(new CustomEvent('themechange', { detail: resolved }));
}


/** 跟随系统时监听偏好变化，返回取消订阅函数 */
export function watchSystemTheme(settings: WorkbenchSettings, onChange: () => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return () => undefined;
  const mql = window.matchMedia(DARK_QUERY);
  const handler = () => {
    if (settings.theme === 'system') onChange();
  };
  mql.addEventListener('change', handler);
  return () => mql.removeEventListener('change', handler);
}
