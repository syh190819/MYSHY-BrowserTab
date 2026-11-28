import { hostOf } from './helpers';

export interface SiteIconInfo {
  emoji: string;
  bg: string;
  color: string;
}

const GRAY_ICON: Omit<SiteIconInfo, 'emoji'> = { bg: 'var(--fill)', color: 'var(--text)' };

const SITE_ICONS: Array<{ hosts: string[]; icon: SiteIconInfo }> = [
  { hosts: ['douyin.com'], icon: { emoji: '🎵', ...GRAY_ICON } },
  { hosts: ['bilibili.com', 'b23.tv'], icon: { emoji: '📺', ...GRAY_ICON } },
  { hosts: ['weibo.com'], icon: { emoji: '📢', ...GRAY_ICON } },
  { hosts: ['zhihu.com'], icon: { emoji: '❓', ...GRAY_ICON } },
  { hosts: ['taobao.com', 'tmall.com'], icon: { emoji: '🛒', ...GRAY_ICON } },
  { hosts: ['jd.com'], icon: { emoji: '🐶', ...GRAY_ICON } },
  { hosts: ['baidu.com'], icon: { emoji: '🔍', ...GRAY_ICON } },
  { hosts: ['weread.qq.com'], icon: { emoji: '📖', ...GRAY_ICON } },
];

export function siteIconFor(url: string): SiteIconInfo | null {
  const host = hostOf(url);
  if (!host) return null;
  const entry = SITE_ICONS.find((s) => s.hosts.some((h) => host === h || host.endsWith(`.${h}`)));
  return entry?.icon ?? null;
}

export function linkIconText(name: string): string {
  const first = name.trim().charAt(0);
  return first || '?';
}
