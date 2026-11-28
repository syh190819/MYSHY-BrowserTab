import { useEffect, useState } from 'react';
import type { Note } from '../types';
import { getAll, putRecord, deleteRecord } from '../db/db';
import { sortNotes } from '../utils/sorters';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';

const COLORS = [
  'var(--card)',
  'var(--fill)',
  'var(--fill-strong)',
  'var(--card-hover)',
  'var(--bg-elevated)',
  'var(--bg)',
];

// 旧数据里存的是彩色 hex，统一映射到黑白灰令牌，避免深色主题下出现亮色块
const LEGACY_COLORS: Record<string, string> = {
  '#fff9c4': 'var(--card)',
  '#ffebee': 'var(--fill)',
  '#e8f5e9': 'var(--fill)',
  '#e3f2fd': 'var(--fill-strong)',
  '#f3e5f5': 'var(--fill-strong)',
  '#ffffff': 'var(--card)',
};

function noteBackground(color: string): string {
  if (COLORS.includes(color)) return color;
  return LEGACY_COLORS[(color || '').toLowerCase()] ?? 'var(--card)';
}

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Note | null>(null);
  const [text, setText] = useState('');
  const [color, setColor] = useState(COLORS[0]);

  const load = async () => {
    const all = await getAll<Note>('notes');
    setNotes(sortNotes(all));
  };

  useEffect(() => {
    void load();
  }, []);

  const openNew = () => {
    setEditing(null);
    setText('');
    setColor(COLORS[0]);
    setShowForm(true);
  };

  const openEdit = (n: Note) => {
    setEditing(n);
    setText(n.text);
    setColor(n.color);
    setShowForm(true);
  };

  const save = async () => {
    if (!text.trim()) return;
    const now = new Date().toISOString();
    if (editing) {
      await putRecord<Note>('notes', { ...editing, text: text.trim(), updatedAt: now });
    } else {
      await putRecord<Note>('notes', {
        text: text.trim(),
        color,
        pinned: false,
        createdAt: now,
        updatedAt: now,
      });
    }
    setShowForm(false);
    await load();
  };

  const togglePin = async (n: Note) => {
    await putRecord<Note>('notes', { ...n, pinned: !n.pinned, updatedAt: new Date().toISOString() });
    await load();
  };

  const remove = async (n: Note) => {
    await deleteRecord('notes', n.id!);
    await load();
  };

  return (
    <div>
      <div className="page-head">
        <h2 className="page-title">便签</h2>
        <div className="page-actions">
          <button className="btn" onClick={openNew}>
            新建便签
          </button>
        </div>
      </div>

      {notes.length === 0 ? (
        <div className="card">
          <EmptyState text="还没有便签，点「新建便签」记一条" />
        </div>
      ) : (
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
          {notes.map((n) => (
            <div key={n.id} className="card" style={{ background: noteBackground(n.color), margin: 0 }}>
              <div style={{ minHeight: 80, whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>{n.text}</div>
              <div className="row" style={{ justifyContent: 'space-between', marginTop: 8 }}>
                <button className="btn small secondary" onClick={() => void togglePin(n)}>
                  {n.pinned ? '取消置顶' : '置顶'}
                </button>
                <div className="row">
                  <button className="btn small secondary" onClick={() => openEdit(n)}>
                    编辑
                  </button>
                  <button className="btn small danger" onClick={() => void remove(n)}>
                    删除
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={showForm} title={editing ? '编辑便签' : '新建便签'} onClose={() => setShowForm(false)}>
        <div className="field">
          <label>内容</label>
          <textarea
            className="textarea"
            rows={5}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </div>
        <div className="field">
          <label>颜色</label>
          <div className="row">
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 6,
                  background: c,
                  border: color === c ? '2px solid var(--text)' : '1px solid var(--border)',
                  cursor: 'pointer',
                }}
              />
            ))}
          </div>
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
