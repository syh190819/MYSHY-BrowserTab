import { hostOf } from './helpers';

export interface SiteIconInfo {
  emoji: string;
  bg: string;
  color: string;
}

const SITE_ICONS: Array<{ hosts: string[]; icon: SiteIconInfo }> = [
  { hosts: ['douyin.com'], icon: { emoji: '🎵', bg: '#161823', color: '#ffffff' } },
  { hosts: ['bilibili.com', 'b23.tv'], icon: { emoji: '📺', bg: '#fb7299', color: '#ffffff' } },
  { hosts: ['weibo.com'], icon: { emoji: '📢', bg: '#e6162d', color: '#ffffff' } },
  { hosts: ['zhihu.com'], icon: { emoji: '❓', bg: '#0066ff', color: '#ffffff' } },
  { hosts: ['taobao.com', 'tmall.com'], icon: { emoji: '🛒', bg: '#ff5000', color: '#ffffff' } },
  { hosts: ['jd.com'], icon: { emoji: '🐶', bg: '#e1251b', color: '#ffffff' } },
  { hosts: ['baidu.com'], icon: { emoji: '🔍', bg: '#2932e1', color: '#ffffff' } },
  { hosts: ['weread.qq.com'], icon: { emoji: '📖', bg: '#07c160', color: '#ffffff' } },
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
