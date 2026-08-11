import { useState } from 'react';
import type { Budget, ExpenseCategory } from '../../types';
import { formatMoney } from '../../utils/helpers';
import Modal from '../Modal';

interface Props {
  open: boolean;
  budgets: Budget[];
  categories: ExpenseCategory[];
  month: string;
  onSave: (budget: Omit<Budget, 'id'>) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
  onClose: () => void;
}

export default function BudgetManager({ open, budgets, categories, month, onSave, onDelete, onClose }: Props) {
  const [categoryId, setCategoryId] = useState<number | ''>('');
  const [amount, setAmount] = useState('');

  const save = async () => {
    const value = Number(amount);
    if (!amount || !Number.isFinite(value) || value < 0) return;
    await onSave({ month, categoryId: categoryId === '' ? null : categoryId, amount: value });
    setAmount('');
    setCategoryId('');
  };

  const list = budgets.filter((b) => b.month === month);

  return (
    <Modal open={open} title={`${month} 预算`} onClose={onClose}>
      <div className="field">
        <label>分类（留空为总预算）</label>
        <select
          className="select"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value ? Number(e.target.value) : '')}
        >
          <option value="">总预算</option>
          {categories
            .filter((c) => c.type === 'expense' && !c.deletedAt)
            .map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
        </select>
      </div>
      <div className="field">
        <label>金额（元）</label>
        <input
          className="input"
          type="number"
          min="0"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
      </div>
      <button className="btn" onClick={() => void save()}>
        添加预算
      </button>

      <h4 style={{ margin: '16px 0 6px' }}>本月预算</h4>
      {list.length === 0 ? (
        <div className="muted">尚未设置预算</div>
      ) : (
        list.map((b) => (
          <div key={b.id} className="list-item">
            <span style={{ flex: 1 }}>
              {b.categoryId === null
                ? '总预算'
                : (categories.find((c) => c.id === b.categoryId)?.name ?? '未知分类')}
            </span>
            <span>{formatMoney(b.amount)}</span>
            <button className="btn small danger" onClick={() => void onDelete(b.id!)}>
              删除
            </button>
          </div>
        ))
      )}
    </Modal>
  );
}
