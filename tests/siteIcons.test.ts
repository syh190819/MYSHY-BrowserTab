import { describe, it, expect } from 'vitest';
import { siteIconFor, linkIconText } from '../src/utils/siteIcons';

describe('siteIconFor', () => {
  it('识别常用站点主域与子域', () => {
    expect(siteIconFor('https://www.douyin.com')?.emoji).toBe('🎵');
    expect(siteIconFor('https://www.bilibili.com/video/1')?.emoji).toBe('📺');
    expect(siteIconFor('https://weibo.com/u/123')?.emoji).toBe('📢');
    expect(siteIconFor('https://www.zhihu.com/question/1')?.emoji).toBe('❓');
    expect(siteIconFor('https://www.taobao.com')?.emoji).toBe('🛒');
    expect(siteIconFor('https://www.jd.com')?.emoji).toBe('🐶');
    expect(siteIconFor('https://www.baidu.com')?.emoji).toBe('🔍');
    expect(siteIconFor('https://weread.qq.com')?.emoji).toBe('📖');
  });

  it('未收录或非法网址返回 null', () => {
    expect(siteIconFor('https://github.com')).toBeNull();
    expect(siteIconFor('not a url')).toBeNull();
    expect(siteIconFor('')).toBeNull();
  });
});

describe('linkIconText', () => {
  it('取名称首字符作为回退图标文字', () => {
    expect(linkIconText('GitHub')).toBe('G');
    expect(linkIconText(' 哔哩哔哩 ')).toBe('哔');
    expect(linkIconText('')).toBe('?');
  });
});
