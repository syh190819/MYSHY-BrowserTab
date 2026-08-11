import { useEffect, useState } from 'react';
import type { Expense, ExpenseCategory } from '../../types';
import { todayStr } from '../../utils/helpers';

interface Props {
  categories: ExpenseCategory[];
  initial: Expense | null;
  onSave: (data: {
    type: 'income' | 'expense';
    amount: number;
    categoryId: number;
    date: string;
    note: string;
  }) => Promise<void>;
  onCancelEdit: () => void;
}

export default function ExpenseForm({ categories, initial, onSave, onCancelEdit }: Props) {
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState<number | ''>('');
  const [date, setDate] = useState(todayStr());
  const [note, setNote] = useState('');

  useEffect(() => {
    if (initial) {
      setType(initial.type);
      setAmount(String(initial.amount));
      setCategoryId(initial.categoryId);
      setDate(initial.date);
      setNote(initial.note);
    } else {
      setType('expense');
      setAmount('');
      setCategoryId('');
      setDate(todayStr());
      setNote('');
    }
  }, [initial]);

  const list = categories.filter((c) => c.type === type && !c.deletedAt);

  const submit = async () => {
    const value = Number(amount);
    if (!amount || !Number.isFinite(value) || value <= 0) {
      window.alert('请输入有效金额');
      return;
    }
    if (categoryId === '') {
      window.alert('请选择分类');
      return;
    }
    await onSave({ type, amount: value, categoryId, date, note: note.trim() });
    if (!initial) {
      setAmount('');
      setCategoryId('');
      setNote('');
    }
  };

  return (
    <div className="card">
      <div className="row" style={{ justifyContent: 'space-between', marginBottom: 10 }}>
        <div className="card-title" style={{ margin: 0 }}>
          {initial ? '编辑记录' : '记一笔'}
        </div>
        {initial && (
          <button className="btn small secondary" onClick={onCancelEdit}>
            取消编辑
          </button>
        )}
      </div>
      <div className="row" style={{ marginBottom: 10 }}>
        <button
          className={type === 'expense' ? 'btn small' : 'btn small secondary'}
          onClick={() => setType('expense')}
        >
          支出
        </button>
        <button
          className={type === 'income' ? 'btn small' : 'btn small secondary'}
          onClick={() => setType('income')}
        >
          收入
        </button>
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
          placeholder="0.00"
        />
      </div>
      <div className="field">
        <label>分类</label>
        <select
          className="select"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value ? Number(e.target.value) : '')}
        >
          <option value="">请选择</option>
          {list.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label>日期</label>
        <input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </div>
      <div className="field">
        <label>备注</label>
        <input className="input" value={note} onChange={(e) => setNote(e.target.value)} />
      </div>
      <button className="btn" onClick={() => void submit()}>
        保存
      </button>
    </div>
  );
}
