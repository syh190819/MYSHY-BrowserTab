import { useEffect, useState } from 'react';
import type { Note } from '../types';
import { getAll, putRecord, deleteRecord } from '../db/db';
import { sortNotes } from '../utils/sorters';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';

const COLORS = ['#fff9c4', '#ffebee', '#e8f5e9', '#e3f2fd', '#f3e5f5', '#ffffff'];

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
    <div className="card">
      <div className="row" style={{ justifyContent: 'space-between', marginBottom: 12 }}>
        <h2 style={{ margin: 0, fontSize: 18 }}>便签</h2>
        <button className="btn" onClick={openNew}>
          新建便签
        </button>
      </div>

      {notes.length === 0 ? (
        <EmptyState text="还没有便签，点「新建便签」记一条" />
      ) : (
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))' }}>
          {notes.map((n) => (
            <div key={n.id} className="card" style={{ background: n.color, margin: 0 }}>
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
                  border: color === c ? '2px solid #1a1a2e' : '1px solid #ddd',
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
