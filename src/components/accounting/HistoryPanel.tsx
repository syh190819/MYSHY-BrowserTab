import type { Expense, ExpenseCategory } from '../../types';
import { formatMoney } from '../../utils/helpers';
import EmptyState from '../EmptyState';

interface Props {
  expenses: Expense[];
  categories: ExpenseCategory[];
  onEdit: (e: Expense) => void;
  onDelete: (e: Expense) => void;
}

export default function HistoryPanel({ expenses, categories, onEdit, onDelete }: Props) {
  if (expenses.length === 0) return <EmptyState text="本月还没有记录" />;
  const nameOf = (id: number) => categories.find((c) => c.id === id)?.name ?? '未分类';
  const sorted = [...expenses].sort((a, b) => (a.date < b.date ? 1 : -1));
  return (
    <div>
      {sorted.map((e) => (
        <div key={e.id} className="list-item">
          <span style={{ flex: 1 }}>
            {nameOf(e.categoryId)} · {e.note || '无备注'}
            <span className="muted"> · {e.date}</span>
          </span>
          <span style={{ color: e.type === 'income' ? 'var(--success)' : 'inherit', fontWeight: 600 }}>
            {e.type === 'income' ? '+' : '-'}
            {formatMoney(e.amount)}
          </span>
          <button className="btn small secondary" onClick={() => onEdit(e)}>
            编辑
          </button>
          <button className="btn small danger" onClick={() => onDelete(e)}>
            删除
          </button>
        </div>
      ))}
    </div>
  );
}
