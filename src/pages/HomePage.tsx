import { useEffect, useState } from 'react';
import type { Expense, Note, PageId, Todo, WorkbenchSettings } from '../types';
import SearchBar from '../components/SearchBar';
import LinksSection from '../components/LinksSection';
import FAB from '../components/FAB';
import { loadSettings } from '../db/settings';
import { getAll } from '../db/db';
import { sortNotes, sortTodos } from '../utils/sorters';
import { todayStr, monthStr, formatMoney } from '../utils/helpers';
import { summarizeMonth } from '../utils/stats';

interface Props {
  onNavigate: (page: PageId) => void;
}

export default function HomePage({ onNavigate }: Props) {
  const [settings, setSettings] = useState<WorkbenchSettings | null>(null);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);

  useEffect(() => {
    void loadSettings().then(setSettings);
    void getAll<Todo>('todos').then((all) => setTodos(sortTodos(all)));
    void getAll<Note>('notes').then((all) => setNotes(sortNotes(all).slice(0, 4)));
    void getAll<Expense>('expenses').then(setExpenses);
  }, []);

  if (!settings) return null;

  const openTodos = todos.filter((t) => !t.done);
  const todayDue = openTodos.filter((t) => t.dueDate === todayStr()).length;
  const month = monthStr();
  const summary = summarizeMonth(expenses.filter((e) => !e.deletedAt), month);

  return (
    <div>
      <SearchBar engines={settings.engines} defaultEngine={settings.defaultEngine} />
      <LinksSection />
      <div className="grid">
        <div className="card">
          <div className="card-title">本月收支</div>
          <div className="row">
            <div>
              <div className="muted">收入</div>
              <div className="success-text" style={{ fontSize: 20, fontWeight: 700 }}>
                {formatMoney(summary.income)}
              </div>
            </div>
            <div>
              <div className="muted">支出</div>
              <div style={{ fontSize: 20, fontWeight: 700 }}>{formatMoney(summary.expense)}</div>
            </div>
          </div>
          <button className="btn small secondary" onClick={() => onNavigate('accounting')}>
            去记账
          </button>
        </div>
        <div className="card">
          <div className="card-title">待办</div>
          <div style={{ fontSize: 26, fontWeight: 700 }}>{openTodos.length} 项未完成</div>
          <div className="danger-text" style={{ fontSize: 12, margin: '4px 0 8px' }}>
            今天到期 {todayDue} 项
          </div>
          {openTodos.slice(0, 3).map((t) => (
            <div key={t.id} className="list-item">
              {t.title}
            </div>
          ))}
          <button className="btn small secondary" onClick={() => onNavigate('todos')}>
            去处理
          </button>
        </div>
        <div className="card">
          <div className="card-title">最近便签</div>
          {notes.length === 0 ? (
            <div className="muted">暂无便签</div>
          ) : (
            notes.map((n) => (
              <div
                key={n.id}
                className="list-item"
                style={{ background: n.color, borderRadius: 6, padding: '6px 10px' }}
              >
                {n.text}
              </div>
            ))
          )}
          <button className="btn small secondary" onClick={() => onNavigate('notes')}>
            查看全部
          </button>
        </div>
      </div>
      <FAB onNavigate={onNavigate} />
    </div>
  );
}
