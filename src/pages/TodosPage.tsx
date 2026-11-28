import { useEffect, useState } from 'react';
import type { Todo } from '../types';
import { getAll, putRecord, deleteRecord } from '../db/db';
import { sortTodos } from '../utils/sorters';
import { todayStr } from '../utils/helpers';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';

export default function TodosPage() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Todo | null>(null);
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');

  const load = async () => {
    const all = await getAll<Todo>('todos');
    setTodos(sortTodos(all));
  };

  useEffect(() => {
    void load();
  }, []);

  const openNew = () => {
    setEditing(null);
    setTitle('');
    setDueDate('');
    setShowForm(true);
  };

  const openEdit = (t: Todo) => {
    setEditing(t);
    setTitle(t.title);
    setDueDate(t.dueDate ?? '');
    setShowForm(true);
  };

  const save = async () => {
    if (!title.trim()) return;
    const now = new Date().toISOString();
    if (editing) {
      await putRecord<Todo>('todos', { ...editing, title: title.trim(), dueDate: dueDate || null });
    } else {
      await putRecord<Todo>('todos', {
        title: title.trim(),
        dueDate: dueDate || null,
        done: false,
        createdAt: now,
      });
    }
    setShowForm(false);
    await load();
  };

  const toggleDone = async (t: Todo) => {
    await putRecord<Todo>('todos', { ...t, done: !t.done });
    await load();
  };

  const remove = async (t: Todo) => {
    await deleteRecord('todos', t.id!);
    await load();
  };

  const isOverdue = (t: Todo) => t.dueDate !== null && !t.done && t.dueDate < todayStr();

  return (
    <div>
      <div className="page-head">
        <h2 className="page-title">待办</h2>
        <div className="page-actions">
          <button className="btn" onClick={openNew}>
            新建待办
          </button>
        </div>
      </div>

      <div className="card">
        {todos.length === 0 ? (
          <EmptyState text="还没有待办" />
        ) : (
          todos.map((t) => (
            <div key={t.id} className="list-item">
              <input
                type="checkbox"
                checked={t.done}
                onChange={() => void toggleDone(t)}
                style={{ width: 18, height: 18 }}
              />
              <span
                style={{
                  flex: 1,
                  textDecoration: t.done ? 'line-through' : 'none',
                  color: t.done ? 'var(--muted)' : 'inherit',
                }}
              >
                {t.title}
              </span>
              {t.dueDate && (
                <span className={isOverdue(t) ? 'badge danger' : 'badge'}>{t.dueDate}</span>
              )}
              <button className="btn small secondary" onClick={() => openEdit(t)}>
                编辑
              </button>
              <button className="btn small danger" onClick={() => void remove(t)}>
                删除
              </button>
            </div>
          ))
        )}
      </div>

      <Modal open={showForm} title={editing ? '编辑待办' : '新建待办'} onClose={() => setShowForm(false)}>
        <div className="field">
          <label>标题</label>
          <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="要做什么" />
        </div>
        <div className="field">
          <label>日期（可选）</label>
          <input className="input" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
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
