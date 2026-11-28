import { useEffect, useState } from 'react';

export type ResolvedTheme = 'light' | 'dark';

function current(): ResolvedTheme {
  if (typeof document === 'undefined') return 'light';
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

/** 订阅实际生效的主题，供图表等需要具体色值的组件使用 */
export function useResolvedTheme(): ResolvedTheme {
  const [theme, setTheme] = useState<ResolvedTheme>(current);

  useEffect(() => {
    const sync = () => setTheme(current());
    sync();
    window.addEventListener('themechange', sync);
    return () => window.removeEventListener('themechange', sync);
  }, []);

  return theme;
}

export interface ChartColors {
  grid: string;
  line: string;
  lineAlt: string;
  bar: string;
  barAlt: string;
  pie: string[];
}

/** 图表专用灰阶配色：只区分明度，不使用彩色 */
export function chartColors(theme: ResolvedTheme): ChartColors {
  if (theme === 'dark') {
    return {
      grid: '#38383a',
      line: '#f5f5f7',
      lineAlt: '#8e8e93',
      bar: '#f5f5f7',
      barAlt: '#6e6e73',
      pie: ['#f5f5f7', '#d1d1d6', '#a1a1a6', '#8e8e93', '#6e6e73', '#48484a', '#3a3a3c', '#2c2c2e'],
    };
  }
  return {
    grid: '#e5e5ea',
    line: '#1d1d1f',
    lineAlt: '#86868b',
    bar: '#1d1d1f',
    barAlt: '#a1a1a6',
    pie: ['#1d1d1f', '#48484a', '#6e6e73', '#86868b', '#a1a1a6', '#c7c7cc', '#d2d2d7', '#e5e5ea'],
  };
}
