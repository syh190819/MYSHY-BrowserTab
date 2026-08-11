import type { WorkbenchSettings } from './types';

export function applyTheme(settings: WorkbenchSettings): void {
  document.documentElement.dataset.theme = settings.theme;
  const body = document.body;
  if (settings.bgType === 'image') {
    body.style.background = `url("${settings.bgValue}") center / cover no-repeat fixed`;
  } else {
    body.style.background = settings.bgValue || (settings.theme === 'dark' ? '#1a1a2e' : '#f4f5f7');
  }
}
