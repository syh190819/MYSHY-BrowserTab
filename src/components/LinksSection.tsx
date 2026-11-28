import { useEffect, useState } from 'react';
import type { LinkGroup, LinkItem } from '../types';
import { getAll, putRecord, deleteRecord } from '../db/db';
import { faviconUrl } from '../utils/helpers';
import { linkIconText, siteIconFor } from '../utils/siteIcons';
import { moveItem } from '../utils/array';
import Modal from './Modal';
import EmptyState from './EmptyState';

function SiteIcon({ link }: { link: LinkItem }) {
  const [imgFailed, setImgFailed] = useState(false);
  useEffect(() => setImgFailed(false), [link.url]);

  const builtin = siteIconFor(link.url);
  if (builtin) {
    return (
      <div className="site-icon" style={{ background: builtin.bg, color: builtin.color }}>
        {builtin.emoji}
      </div>
    );
  }

  const fav = faviconUrl(link.url);
  if (fav && !imgFailed) {
    return (
      <img
        className="site-icon site-icon-img"
        src={fav}
        alt={link.name}
        onError={() => setImgFailed(true)}
      />
    );
  }

  return <div className="site-icon site-icon-fallback">{linkIconText(link.name)}</div>;
}

export default function LinksSection() {
  const [groups, setGroups] = useState<LinkGroup[]>([]);
  const [activeGroupId, setActiveGroupId] = useState<number | null>(null);
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<LinkItem | null>(null);
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [filter, setFilter] = useState('');

  const loadGroups = async () => {
    const gs = (await getAll<LinkGroup>('link_groups')).sort((a, b) => a.sort - b.sort);
    setGroups(gs);
    setActiveGroupId((cur) => cur ?? gs[0]?.id ?? null);
  };

  const loadLinks = async (groupId: number) => {
    const all = await getAll<LinkItem>('links');
    setLinks(all.filter((l) => l.groupId === groupId).sort((a, b) => a.sort - b.sort));
  };

  useEffect(() => {
    void loadGroups();
  }, []);

  useEffect(() => {
    if (activeGroupId != null) void loadLinks(activeGroupId);
  }, [activeGroupId, showForm]);

  const openNew = () => {
    setEditing(null);
    setName('');
    setUrl('');
    setShowForm(true);
  };

  const openEdit = (link: LinkItem) => {
    setEditing(link);
    setName(link.name);
    setUrl(link.url);
    setShowForm(true);
  };

  const save = async () => {
    if (!name.trim() || !url.trim() || activeGroupId == null) return;
    const normalized = url.includes('://') ? url : `https://${url}`;
    if (editing) {
      await putRecord<LinkItem>('links', { ...editing, name: name.trim(), url: normalized });
    } else {
      const maxSort = links.length ? Math.max(...links.map((l) => l.sort)) : -1;
      await putRecord<LinkItem>('links', {
        groupId: activeGroupId,
        name: name.trim(),
        url: normalized,
        iconUrl: null,
        sort: maxSort + 1,
      });
    }
    setShowForm(false);
    if (activeGroupId != null) await loadLinks(activeGroupId);
  };

  const remove = async (link: LinkItem) => {
    await deleteRecord('links', link.id!);
    if (activeGroupId != null) await loadLinks(activeGroupId);
  };

  const onDrop = async (toIndex: number) => {
    if (dragIndex == null || dragIndex === toIndex) return;
    const next = moveItem(links, dragIndex, toIndex);
    setLinks(next);
    for (let i = 0; i < next.length; i++) {
      await putRecord<LinkItem>('links', { ...next[i], sort: i });
    }
    setDragIndex(null);
  };

  const addGroup = async () => {
    const groupName = window.prompt('分组名称');
    if (!groupName?.trim()) return;
    const maxSort = groups.length ? Math.max(...groups.map((g) => g.sort)) : -1;
    const id = await putRecord<LinkGroup>('link_groups', { name: groupName.trim(), sort: maxSort + 1 });
    setActiveGroupId(id);
    await loadGroups();
  };

  const removeGroup = async (group: LinkGroup) => {
    if (!window.confirm(`删除分组「${group.name}」及其全部链接？`)) return;
    const all = await getAll<LinkItem>('links');
    for (const l of all.filter((x) => x.groupId === group.id)) {
      await deleteRecord('links', l.id!);
    }
    await deleteRecord('link_groups', group.id!);
    setActiveGroupId(null);
    await loadGroups();
  };

  const activeGroup = groups.find((g) => g.id === activeGroupId);
  const keyword = filter.trim().toLowerCase();
  const filteredLinks = keyword
    ? links.filter(
        (l) =>
          l.name.toLowerCase().includes(keyword) || l.url.toLowerCase().includes(keyword),
      )
    : links;

  return (
    <div className="card">
      <div className="row" style={{ justifyContent: 'space-between', marginBottom: 10 }}>
        <div className="row">
          {groups.map((g) => (
            <button
              key={g.id}
              className="nav-btn"
              style={{
                background: activeGroupId === g.id ? 'var(--fill)' : 'transparent',
                color: activeGroupId === g.id ? 'var(--text)' : 'var(--muted)',
                fontWeight: activeGroupId === g.id ? 600 : 500,
              }}
              onClick={() => setActiveGroupId(g.id!)}
            >
              {g.name}
            </button>
          ))}
        </div>
        <div className="row">
          <button className="btn small secondary" onClick={addGroup}>
            新建分组
          </button>
          <button className="btn small" onClick={openNew}>
            添加网站
          </button>
        </div>
      </div>

      {activeGroup && (
        <div className="row" style={{ marginBottom: 10 }}>
          <span className="muted">当前分组：{activeGroup.name}</span>
          <button className="btn small secondary" onClick={() => removeGroup(activeGroup)}>
            删除分组
          </button>
        </div>
      )}

      {links.length === 0 ? (
        <EmptyState text="这个分组还没有链接，点右上角「添加网站」" />
      ) : (
        <>
          <input
            className="input"
            style={{ marginBottom: 10 }}
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="过滤当前分组链接（名称或网址）"
          />
          {filteredLinks.length === 0 ? (
            <EmptyState text="没有匹配的链接" />
          ) : (
            <div className="grid">
              {filteredLinks.map((link, index) => (
                <div
                  key={link.id}
                  className="card"
                  draggable={!keyword}
                  onDragStart={() => setDragIndex(index)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => void onDrop(index)}
                  style={{
                    margin: 0,
                    padding: 12,
                    textAlign: 'center',
                    cursor: keyword ? 'default' : 'grab',
                  }}
                >
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    style={{ textDecoration: 'none', color: 'inherit' }}
                  >
                    <SiteIcon link={link} />
                    <div
                      style={{
                        marginTop: 6,
                        fontSize: 13,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {link.name}
                    </div>
                  </a>
                  <div className="row" style={{ justifyContent: 'center', marginTop: 6 }}>
                    <button className="btn small secondary" onClick={() => openEdit(link)}>
                      编辑
                    </button>
                    <button className="btn small danger" onClick={() => void remove(link)}>
                      删除
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      <Modal open={showForm} title={editing ? '编辑网站' : '添加网站'} onClose={() => setShowForm(false)}>
        <div className="field">
          <label>名称</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="例如：GitHub" />
        </div>
        <div className="field">
          <label>网址</label>
          <input className="input" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="例如：github.com" />
        </div>
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <button className="btn" onClick={() => void save()}>
            保存
          </button>
        </div>
      </Modal>
    </div>
  );
}
